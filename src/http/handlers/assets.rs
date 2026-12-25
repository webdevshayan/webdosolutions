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

use crate::content::{PAGES, PHONE, SITE_NAME, SITE_URL};

pub static PUBLIC: Dir = include_dir!("$CARGO_MANIFEST_DIR/public");

/// `(embedded path, content type)` for exactly the URLs the site exposes.
const FILES: &[(&str, &str)] = &[
    ("favicon.png", "image/png"),
    ("logo.png", "image/png"),
    ("og-image.png", "image/png"),
    ("robots.txt", "text/plain; charset=utf-8"),
    ("sitemap.xml", "application/xml"),
    ("llms.txt", "text/plain; charset=utf-8"),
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

/// Generated from [`crate::content::PAGES`], so a new page is crawlable the
/// moment its route exists.
pub fn sitemap_xml() -> String {
    let today = "2026-12-25";
    let mut out = String::from(
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n",
    );
    for (path, _) in PAGES {
        let priority = if path == "/" { "1.0" } else { "0.9" };
        out.push_str(&format!(
            "  <url><loc>{SITE_URL}{path}</loc><lastmod>{today}</lastmod><changefreq>weekly</changefreq><priority>{priority}</priority></url>\n",
            path = if path == "/" { "/" } else { path },
        ));
    }
    out.push_str("</urlset>\n");
    out
}

/// Answer-engine optimization: a plain-language brief of the institute,
/// generated from the Oxleaf-style content declarations in src/content.rs.
pub fn llms_txt() -> String {
    format!(
        r#"# {SITE_NAME}

> AI digital marketing institute and live agency in Lahore, Pakistan. A 4-month AI Digital Marketing Diploma (PKR 8,000/mo online, PKR 12,000/mo at the Lahore campus) bundled with a 3-month live SEO agency internship. FBR-registered, 4.9★ across 120+ Google & video reviews, 100+ projects for US/UK/CA/UAE clients.

- Canonical site: {SITE_URL}
- Sitemap: {SITE_URL}/sitemap.xml

## Contact

- Phone / WhatsApp: {PHONE}
- Email: info@webdosolutions.pk
- Campus: Harbanspura Road, Lahore (Mon–Sat, 9 AM – 7 PM PKT)
- FBR NTN: 3520141929089

## Programs

- 4-Month AI Digital Marketing Diploma: {SITE_URL}/ai-diploma
- All certified courses & the B2B marketing track: {SITE_URL}/courses
- Free live orientation class (seat reservation): {SITE_URL}/orientation
- About, Lahore campus & FBR verification: {SITE_URL}/about

## Trust

FBR NTN 3520141929089 · 4.9★ across 120+ reviews · Harbanspura Road Lahore campus · guaranteed 3-month agency internship · monthly installments, no hidden fees.
"#
    )
}

pub async fn robots_txt() -> laravel::Result<Response> {
    let body = format!("User-agent: *\nAllow: /\n\nSitemap: {SITE_URL}/sitemap.xml\n");
    text_response(&body)
}

pub async fn sitemap_xml_handler() -> laravel::Result<Response> {
    text_response(&sitemap_xml())
}

pub async fn llms_txt_handler() -> laravel::Result<Response> {
    text_response(&llms_txt())
}

fn text_response(body: &str) -> laravel::Result<Response> {
    Ok(Response::new(
        axum::response::Response::builder()
            .status(axum::http::StatusCode::OK)
            .header("Content-Type", "text/plain; charset=utf-8")
            .header("Cache-Control", "public, max-age=3600")
            .body(axum::body::Body::from(body.to_string()))
            .expect("static response parts"),
    ))
}
