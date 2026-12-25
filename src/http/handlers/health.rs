// Health endpoint. Laravel convention: GET /up returns 200 when the
// application is reachable. The site is stateless (no database), so the
// reachable handler itself proves the app is up.
use laravel::http::Response;

pub async fn handle() -> laravel::Result<Response> {
    let payload = serde_json::json!({"status": "ok", "up": true, "app": "webdosolutions"});
    Ok(Response::new(
        axum::response::Response::builder()
            .status(axum::http::StatusCode::OK)
            .header("Content-Type", "application/json")
            .body(axum::body::Body::from(payload.to_string()))
            .expect("static response parts"),
    ))
}
