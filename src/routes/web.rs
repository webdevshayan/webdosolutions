use laravel::prelude::*;

use crate::http::handlers::{api, assets, health, pages};

/// All routes. Marketing pages are public, stateless, and read-only; the
/// portals and the JSON API add sessions, cookies, and the database.
///
/// Views live under the embedded `site` namespace (see `src/app.rs`), so the
/// deployed binary carries its own templates and reads nothing from disk.
pub fn routes(route: &mut Router) {
    // Marketing pages.
    route.get("/", pages::home);
    route.get("/courses", pages::courses);
    route.get("/courses/{slug}", pages::course_detail);
    route.get("/ai-diploma", pages::diploma);
    route.get("/job-based-b2b-marketing-course", pages::b2b);
    route.get("/orientation", pages::orientation);
    route.get("/blog", pages::blog);
    route.get("/blog/{slug}", pages::blog_post);
    route.get("/about", pages::about);
    route.get("/verify-certificate", pages::verify_certificate);
    route.get("/policies", pages::policies);
    route.get("/ai-digital-marketing-master-course", pages::diploma);

    // Portals.
    route.get("/portal", pages::portal);
    route.get("/admin", pages::admin);

    // JSON API: public.
    route.post("/api/leads", api::leads);
    route.get("/api/verify", api::verify);
    route.post("/api/auth/register", api::auth_register);
    route.post("/api/auth/login", api::auth_login);
    route.post("/api/auth/logout", api::auth_logout);
    route.post("/api/enroll", api::enroll);

    // JSON API: admin CMS.
    route.get("/api/admin/stats", api::admin_stats);
    route.get("/api/admin/lists", api::admin_lists);
    route.patch("/api/admin/leads/{id}", api::admin_lead);
    route.patch("/api/admin/enrollments/{id}", api::admin_enrollment);
    route.post("/api/admin/certificates", api::admin_certificates);
    route.patch("/api/admin/certificates/{id}", api::admin_certificate);
    route.post("/api/admin/posts", api::admin_posts);
    route.patch("/api/admin/posts/{id}", api::admin_post);
    route.patch("/api/admin/courses/{id}", api::admin_course);

    // The application's own files - favicon, logo, OG image, robots.txt,
    // sitemap.xml, llms.txt, the interactive behavior layer, and photography
    // - served from the binary, so no request is ever answered by a static
    // file server. The allowlist lives in the handler.
    route.get("/favicon.png", assets::favicon);
    route.get("/logo.png", assets::logo);
    route.get("/og-image.png", assets::og_image);
    route.get("/robots.txt", assets::robots_txt);
    route.get("/sitemap.xml", assets::sitemap_xml);
    route.get("/llms.txt", assets::llms_txt);
    // Real media scraped from the live webdosolutions.net: the hero-section
    // video (Sir Ozair Sharif's talking-head loop) and photography.
    route.get("/videos/hero.webm", assets::hero_video);
    route.get("/images/ozair-sharif.png", assets::ozair_photo);
    route.get("/images/orientation-thumb.jpg", assets::orientation_thumb);
    route.get("/images/webdo-logo.png", assets::webdo_logo);
    // New redesign assets.
    route.get("/js/app.js", assets::app_js);
    route.get("/images/campus.jpg", assets::campus_photo);
    route.get("/images/agency.jpg", assets::agency_photo);

    // Health check, Laravel convention: GET /up answers 200 when the
    // application is reachable.
    route.get("/up", health::handle);

    route.fallback(async || laravel::abort(404));
}
