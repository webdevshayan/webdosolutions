use laravel::testing::prelude::*;

use app::content::PAGES;

#[laravel::test]
async fn the_home_page_renders(app: Application) {
    app.get("/").await.assert_ok().assert_see("Webdo Solutions");
}

#[laravel::test]
async fn every_marketing_page_renders(app: Application) {
    for path in [
        "/courses",
        "/ai-diploma",
        "/about",
        "/orientation",
        "/job-based-b2b-marketing-course",
        "/blog",
        "/verify-certificate",
        "/policies",
        "/portal",
        "/admin",
    ] {
        app.get(path).await.assert_ok();
    }
}

#[laravel::test]
async fn a_phone_user_agent_gets_the_responsive_flagship(app: Application) {
    let response = app
        .get("/")
        .header(
            "user-agent",
            "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
        )
        .await;
    response.assert_ok().assert_see("data-view=\"desktop\"");
}

#[laravel::test]
async fn a_desktop_user_agent_gets_the_desktop_flagship(app: Application) {
    app.get("/").await.assert_ok().assert_see("data-view=\"desktop\"");
}

#[laravel::test]
async fn every_sitemap_route_renders(app: Application) {
    for (path, _) in PAGES {
        app.get(path).await.assert_ok();
    }
}

#[laravel::test]
async fn an_unknown_path_is_a_404(app: Application) {
    app.get("/route-not-found").await.assert_status(404);
}

#[laravel::test]
async fn the_health_endpoint_answers(app: Application) {
    app.get("/up").await.assert_ok().assert_see("ok");
}

#[laravel::test]
async fn public_files_are_served_by_the_application(app: Application) {
    for path in [
        "/favicon.png",
        "/logo.png",
        "/og-image.png",
        "/robots.txt",
        "/sitemap.xml",
        "/llms.txt",
        "/videos/hero.webm",
        "/images/ozair-sharif.png",
        "/images/orientation-thumb.jpg",
        "/images/webdo-logo.png",
        "/js/app.js",
        "/images/campus.jpg",
    ] {
        app.get(path).await.assert_ok();
    }
}

#[laravel::test]
async fn the_sitemap_declares_every_page(app: Application) {
    let response = app.get("/sitemap.xml").await;
    for (path, _) in PAGES {
        let expected = if path == "/" { "/" } else { path };
        response.assert_see(expected);
    }
}

#[laravel::test]
async fn every_page_carries_seo_meta(app: Application) {
    for path in [
        "/",
        "/courses",
        "/ai-diploma",
        "/about",
        "/orientation",
        "/blog",
        "/verify-certificate",
        "/policies",
    ] {
        app.get(path).await.assert_see("rel=\"canonical\"");
    }
}
