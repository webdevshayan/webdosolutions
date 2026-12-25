// Vercel Rust runtime entry point.
//
// The application itself is a Laravel Rust app: routes in src/routes/web.rs,
// handlers in src/http/handlers, views, and public files embedded in the
// binary (see src/app.rs). Vercel runs this file as a serverless function,
// so this adapter boots the application once per instance, converts its Axum
// router's responses to the Lambda payload, and hands it every request.
//
// Vercel rewrites (see vercel.json) forward the original route in the query
// string; this adapter reconstructs the original URI so the Laravel router
// sees exactly the path the visitor requested.
use std::collections::HashMap;

use http_body_util::BodyExt;
use tokio::sync::OnceCell;
use tower::ServiceExt;
use vercel_runtime::{Error, Request, Response, ResponseBody, run, service_fn};

/// The Laravel router, built once per serverless instance and reused for
/// every invocation on that instance (warm invocations skip the boot).
static ROUTER: OnceCell<axum::Router> = OnceCell::const_new();

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(service_fn(handler)).await
}

/// Boot the application and turn it into its Axum router, as the deployment
/// guide describes for serving the router yourself.
async fn router() -> &'static axum::Router {
    ROUTER
        .get_or_init(|| async {
            let application = app::configure().try_create().expect("the application builds");
            application.boot().await.expect("the application boots");
            application.into_router()
        })
        .await
}

/// Rebuild the visitor's original URI from the rewrite query string, so the
/// router dispatches on the path the browser asked for.
fn original_uri(method: &str, route: &str) -> String {
    match (method, route) {
        // Pages: vercel.json sends the page name.
        ("GET", "home") => "/".to_string(),
        ("GET", "courses") => "/courses".to_string(),
        ("GET", "diploma") => "/ai-diploma".to_string(),
        ("GET", "about") => "/about".to_string(),
        ("GET", "orientation") => "/orientation".to_string(),
        // Health check, Laravel convention.
        (_, "up") => "/up".to_string(),
        // Rewrites that already carry a path (the embedded public files)
        // pass through unchanged.
        (_, path) if path.starts_with('/') => path.to_string(),
        // Unreachable through vercel.json; the router's fallback answers 404.
        _ => "/route-not-found".to_string(),
    }
}

/// Percent-decode a rewrite parameter (Vercel may encode `/` as `%2F` in the
/// destination query). Only `%XX` sequences are touched; everything else is
/// preserved byte-for-byte.
fn pct_decode(value: &str) -> String {
    let bytes = value.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' && i + 2 < bytes.len() {
            let hex = &bytes[i + 1..i + 3];
            if let Ok(code) = u8::from_str_radix(std::str::from_utf8(hex).unwrap_or(""), 16) {
                out.push(code);
                i += 3;
                continue;
            }
        }
        out.push(bytes[i]);
        i += 1;
    }
    String::from_utf8(out).unwrap_or_else(|_| value.to_string())
}

fn not_found() -> Result<Response<ResponseBody>, Error> {
    Ok(Response::builder()
        .status(404u16)
        .header("Content-Type", "text/plain; charset=utf-8")
        .body(ResponseBody::from("Not found"))?)
}

async fn handler(req: Request) -> Result<Response<ResponseBody>, Error> {
    let query: HashMap<String, String> = req
        .uri()
        .query()
        .unwrap_or_default()
        .split('&')
        .filter_map(|kv| {
            let (key, value) = kv.split_once('=')?;
            Some((key.to_string(), value.to_string()))
        })
        .collect();
    let Some(route) = query.get("route").cloned() else {
        // Direct hits on /api/index carry no rewrite parameters.
        return not_found();
    };
    let route = pct_decode(&route);

    // Forward every other query parameter (e.g. /api/verify?id=…) onto the
    // reconstructed URI, so handlers see the visitor's full query string.
    let rest: Vec<String> = req
        .uri()
        .query()
        .unwrap_or_default()
        .split('&')
        .filter(|kv| !kv.is_empty() && kv.split('=').next() != Some("route"))
        .map(|kv| kv.to_string())
        .collect();

    let (parts, body) = req.into_parts();
    // Vercel and uptime checkers send HEAD; axum answers it for GET routes.
    let method = match parts.method {
        http::Method::HEAD => "GET".to_string(),
        ref other => other.as_str().to_string(),
    };
    let mut uri = original_uri(method.as_str(), route.as_str());
    if !rest.is_empty() {
        uri.push('?');
        uri.push_str(&rest.join("&"));
    }

    // The body is fully buffered before dispatch, then rebuilt on the
    // application's own body type, so the router sees the visitor's method,
    // path, and headers unchanged.
    let bytes = body.collect().await?.to_bytes();
    let mut builder = http::Request::builder()
        .method(parts.method.clone())
        .uri(uri)
        .version(parts.version);
    for (key, value) in parts.headers.iter() {
        builder = builder.header(key, value);
    }
    let app_request = builder.body(axum::body::Body::from(bytes))?;

    // Router clones are cheap (shared internals); `oneshot` consumes the
    // service, so each invocation gets its own handle to the same router.
    let response = router().await.clone().oneshot(app_request).await?;
    let (app_parts, app_body) = response.into_parts();
    let bytes = app_body.collect().await?.to_bytes();

    let mut builder = Response::builder().status(app_parts.status);
    for (key, value) in app_parts.headers {
        if let Some(key) = key {
            builder = builder.header(key, value);
        }
    }
    builder.body(ResponseBody::from(bytes)).map_err(Into::into)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn pages_map_to_their_routes() {
        assert_eq!(original_uri("GET", "home"), "/");
        assert_eq!(original_uri("GET", "courses"), "/courses");
        assert_eq!(original_uri("GET", "diploma"), "/ai-diploma");
        assert_eq!(original_uri("GET", "about"), "/about");
        assert_eq!(original_uri("GET", "orientation"), "/orientation");
        assert_eq!(original_uri("GET", "up"), "/up");
    }

    #[test]
    fn embedded_public_files_pass_through() {
        assert_eq!(original_uri("GET", "/favicon.png"), "/favicon.png");
        assert_eq!(original_uri("GET", "/og-image.png"), "/og-image.png");
        assert_eq!(original_uri("GET", "/robots.txt"), "/robots.txt");
        assert_eq!(original_uri("GET", "/sitemap.xml"), "/sitemap.xml");
        assert_eq!(original_uri("GET", "/llms.txt"), "/llms.txt");
    }

    #[test]
    fn percent_encoded_asset_paths_decode() {
        assert_eq!(original_uri("GET", &pct_decode("%2Frobots.txt")), "/robots.txt");
        assert_eq!(pct_decode("/llms.txt"), "/llms.txt");
        assert_eq!(pct_decode("plain"), "plain");
    }

    #[test]
    fn unknown_routes_fall_back_to_the_404_path() {
        assert_eq!(original_uri("GET", "bogus"), "/route-not-found");
    }
}
