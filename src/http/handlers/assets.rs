// The application's own files, served from inside the binary.
//
// Every file the visitor can fetch - favicon, logo, OG image, robots.txt,
// sitemap.xml, llms.txt - ships embedded at build time and is served by this
// allowlist, so the deployed application answers every request itself:
// nothing ever falls through to a static file server. Paths not in the
// allowlist never resolve, which keeps the route set closed even though the
// embedded directory could serve more.
use include_dir::{Dir, include_dir};
use laravel::http::Response;

pub static PUBLIC: Dir = include_dir!("$CARGO_MANIFEST_DIR/public");

/// `(embedded path, content type)` for exactly the URLs the site exposes.
const FILES: &[(&str, &str)] = &[
    ("favicon.png", "image/png"),
    ("logo.png", "image/png"),
    ("og-image.png", "image/png"),
    ("robots.txt", "text/plain; charset=utf-8"),
    ("sitemap.xml", "application/xml"),
    ("llms.txt", "text/plain; charset=utf-8"),
    // Real assets grabbed from the live webdosolutions.net: the hero-section
    // video (Sir Ozair Sharif's 10s talking-head loop) and photography.
    ("videos/hero.webm", "video/webm"),
    ("images/ozair-sharif.png", "image/png"),
    ("images/orientation-thumb.jpg", "image/jpeg"),
    ("images/webdo-logo.png", "image/png"),
    // New Stitch redesign assets: the interactive behavior layer and the
    // generated campus photography.
    ("js/app.js", "application/javascript; charset=utf-8"),
    ("images/campus.jpg", "image/jpeg"),
    ("images/agency.jpg", "image/jpeg"),
];

/// Serve one embedded file, or 404 when the path is not in the allowlist.
async fn serve(path: &'static str) -> laravel::Result<Response> {
    let Some((_, content_type)) = FILES.iter().find(|(known, _)| *known == path) else {
        return Err(laravel::abort(404));
    };
    let Some(file) = PUBLIC.get_file(path) else {
        return Err(laravel::abort(404));
    };

    Ok(Response::new(
        axum::response::Response::builder()
            .status(axum::http::StatusCode::OK)
            .header("Content-Type", *content_type)
            .header("Cache-Control", "public, max-age=3600")
            .body(axum::body::Body::from(file.contents().to_vec()))
            .expect("static response parts"),
    ))
}

/// One named handler per URL, each pinned to its allowlisted file.
pub async fn favicon() -> laravel::Result<Response> {
    serve("favicon.png").await
}

pub async fn logo() -> laravel::Result<Response> {
    serve("logo.png").await
}

pub async fn og_image() -> laravel::Result<Response> {
    serve("og-image.png").await
}

pub async fn app_js() -> laravel::Result<Response> {
    serve("js/app.js").await
}

pub async fn campus_photo() -> laravel::Result<Response> {
    serve("images/campus.jpg").await
}

pub async fn agency_photo() -> laravel::Result<Response> {
    serve("images/agency.jpg").await
}

pub async fn robots_txt() -> laravel::Result<Response> {
    serve("robots.txt").await
}

pub async fn sitemap_xml() -> laravel::Result<Response> {
    serve("sitemap.xml").await
}

pub async fn llms_txt() -> laravel::Result<Response> {
    serve("llms.txt").await
}

pub async fn hero_video() -> laravel::Result<Response> {
    serve("videos/hero.webm").await
}

pub async fn ozair_photo() -> laravel::Result<Response> {
    serve("images/ozair-sharif.png").await
}

pub async fn orientation_thumb() -> laravel::Result<Response> {
    serve("images/orientation-thumb.jpg").await
}

pub async fn webdo_logo() -> laravel::Result<Response> {
    serve("images/webdo-logo.png").await
}
