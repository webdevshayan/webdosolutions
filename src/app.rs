use laravel::Application;
use laravel::foundation::ApplicationBuilder;

use crate::routes;

/// Application configuration, in the Laravel Rust convention: routes are
/// registered in `src/routes`, handlers live in `src/http/handlers`, and the
/// pages themselves are views under `resources/views`. Files in `public/`
/// (favicon, logo, OG image, robots.txt, sitemap.xml, llms.txt) are served by
/// the framework's public-file server, so every request - assets included -
/// is answered by this application.
///
/// No route group below mounts sessions or encrypted cookies, so no `APP_KEY`
/// and no session storage are required - the serverless runtime has no
/// writable filesystem outside `/tmp`.
pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_views(|views, _| {
            // The pages ship embedded in the binary, so the deployed
            // application reads no templates from disk: one serverless
            // bundle carries code, views, and files alike.
            views.namespace("site", laravel::embed!("resources/views"));
        })
        .with_routing(|routing, _| {
            // Groupless routes: no session, no CSRF check, no prefix. The
            // marketing pages and the /up health check live here.
            routing.routes(routes::web::routes);
        })
        .with_middleware(|middleware, _| {
            // The server answers for the production domain, the *.vercel.app
            // preview domains, and localhost during development, and it keeps
            // no host-dependent state (no sessions, no signed URLs), so any
            // host is trusted.
            middleware.trust_hosts(["*"]);
        })
}

/// Build the application, as `app::create()`.
///
/// # Panics
///
/// Panics with the [`laravel::foundation::StartupError`] when the application
/// can't be built, for example when required configuration is missing.
pub fn create() -> Application {
    configure().create()
}
