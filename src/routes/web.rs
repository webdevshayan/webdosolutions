use laravel::prelude::*;

use crate::http::handlers::{assets, health, pages};

/// Pages, and the application's own files, registered without a middleware
/// group: every route here is public, stateless, and read-only.
///
/// Views live under the embedded `site` namespace (see `src/app.rs`), so the
/// deployed binary carries its own templates and reads nothing from disk.
pub fn routes(route: &mut Router) {
    // Marketing pages. The homepage is responsive by design: the server
    // sniffs the visitor's user agent and paints the 390px flagship design
    // on phones, the 1280px design everywhere else - no client redirect.
    route.get("/", pages::home);
    route.get("/courses", pages::courses);
    route.get("/ai-diploma", pages::diploma);
    route.get("/about", pages::about);
    route.get("/orientation", pages::orientation);

    // The application's own files - favicon, logo, OG image, robots.txt,
    // sitemap.xml, llms.txt - served from the binary, so no request is ever
    // answered by a static file server. The allowlist lives in the handler.
    route.get("/favicon.png", assets::favicon);
    route.get("/logo.png", assets::logo);
    route.get("/og-image.png", assets::og_image);
    route.get("/robots.txt", assets::robots_txt);
    route.get("/sitemap.xml", assets::sitemap_xml);
    route.get("/llms.txt", assets::llms_txt);
    // Real media scraped from the live site: hero-section video + photography.
    route.get("/videos/hero.webm", assets::hero_video);
    route.get("/images/ozair-sharif.png", assets::ozair_photo);
    route.get("/images/orientation-thumb.jpg", assets::orientation_thumb);
    route.get("/images/webdo-logo.png", assets::webdo_logo);

    // Health check, Laravel convention: GET /up answers 200 when the
    // application is reachable.
    route.get("/up", health::handle);

    route.fallback(async || laravel::abort(404));
}
