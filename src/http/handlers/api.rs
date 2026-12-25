//! The application's JSON API: public lead capture and certificate
//! verification, student auth + enrollment, and the admin CMS endpoints.
//! Every handler shares one response builder and one admin guard.

use http::HeaderMap;
use laravel::http::Json as LaravelJson;
use laravel::http::Response;
use serde_json::{Value as Json, json};

use crate::auth::{self, Session};
use crate::db;

/// Success response builder.
fn ok_json(status: u16, body: Json) -> laravel::Result<Response> {
    let bytes = serde_json::to_vec(&body).expect("serializable JSON");
    let response = axum::response::Response::builder()
        .status(axum::http::StatusCode::from_u16(status).expect("valid status"))
        .header("Content-Type", "application/json")
        .body(axum::body::Body::from(bytes))
        .expect("static response parts");
    Ok(Response::new(response))
}

fn error_json(status: u16, message: &str) -> laravel::Result<Response> {
    ok_json(status, json!({ "ok": false, "error": message }))
}

/// Best-effort diagnostics for audit failures (never surfaced to visitors).
pub fn log_note(note: &str) {
    eprintln!("[webdo] {note}");
}

/// POST /api/leads — orientation seat passes, campus inquiries, B2B seats.
pub async fn leads(LaravelJson(body): LaravelJson<Json>) -> laravel::Result<Response> {
    let name = body["name"].as_str().unwrap_or("").trim().to_string();
    let phone = body["phone"].as_str().unwrap_or("").trim().to_string();
    let kind = body["type"].as_str().unwrap_or("orientation").to_string();
    if name.len() < 2 || phone.len() < 7 {
        return error_json(400, "Please enter a valid name and WhatsApp number.");
    }
    let conn = db::conn().await;
    let result = conn
        .execute(
            "INSERT INTO leads (name, phone, type, mode, message, status, created_at) VALUES (?1, ?2, ?3, ?4, ?5, 'new', ?6)",
            libsql::params![name, phone, kind, body["mode"].as_str(), body["message"].as_str(), db::now()],
        )
        .await;
    match result {
        Ok(_) => ok_json(200, json!({ "ok": true })),
        Err(_) => error_json(503, "Storage unavailable. WhatsApp us at +92 305 5245594."),
    }
}

/// GET /api/verify?id=WDS-2026-8419 — the public certificate registry.
pub async fn verify(uri: axum::http::Uri) -> laravel::Result<Response> {
    let id = uri
        .query()
        .and_then(|query| query.split('&').find(|pair| pair.starts_with("id=")))
        .and_then(|pair| pair.strip_prefix("id="))
        .map(|value| value.to_uppercase())
        .unwrap_or_default();
    if id.trim().is_empty() {
        return error_json(400, "Enter a certificate ID.");
    }
    let conn = db::conn().await;
    match db::select_one_json(
        conn,
        "SELECT cert_id, student_name, course_title, signed_by, status, issued_on FROM certificates WHERE cert_id = ?1",
        libsql::params![id.trim()],
    )
    .await
    {
        Ok(Some(row)) => {
            let status = row["status"].as_str().unwrap_or("active").to_string();
            let desc = format!(
                "Graduate: {} • Program: {} • Issued {} • Signed by {}.{}",
                row["student_name"].as_str().unwrap_or(""),
                row["course_title"].as_str().unwrap_or(""),
                row["issued_on"].as_str().unwrap_or("2026"),
                row["signed_by"].as_str().unwrap_or("Sir Ozair Sharif"),
                if status == "revoked" {
                    " ⚠ RECORD REVOKED."
                } else {
                    ""
                }
            );
            ok_json(200, json!({ "found": true, "status": status, "desc": desc }))
        }
        Ok(None) => ok_json(200, json!({ "found": false, "desc": "" })),
        Err(_) => {
            let fallback = crate::content::certificate_seed()
                .into_iter()
                .find(|cert| cert["certId"] == *id.trim());
            match fallback {
                Some(cert) => ok_json(
                    200,
                    json!({
                        "found": true,
                        "status": "active",
                        "desc": format!(
                            "Graduate: {} • Program: {} • Issued {} • Signed by {}.",
                            cert["studentName"], cert["courseTitle"], cert["issuedOn"], cert["signedBy"]
                        )
                    }),
                ),
                None => ok_json(200, json!({ "found": false, "desc": "" })),
            }
        }
    }
}

/// POST /api/auth/register — student accounts.
pub async fn auth_register(LaravelJson(body): LaravelJson<Json>) -> laravel::Result<Response> {
    let name = body["name"].as_str().unwrap_or("").trim().to_string();
    let email = body["email"].as_str().unwrap_or("").trim().to_lowercase();
    let phone = body["phone"].as_str().unwrap_or("").trim().to_string();
    let password = body["password"].as_str().unwrap_or("");
    if name.len() < 2 || !email.contains('@') || phone.len() < 7 || password.len() < 8 {
        return error_json(400, "Check your details (password must be 8+ characters).");
    }
    let conn = db::conn().await;
    let existing = db::scalar_params(
        conn,
        "SELECT COUNT(*) FROM users WHERE email = ?1",
        libsql::params![email.clone()],
    )
    .await
    .unwrap_or(0);
    if existing > 0 {
        return error_json(409, "An account with this email already exists. Try logging in.");
    }
    let result = conn
        .execute(
            "INSERT INTO users (name, email, phone, password_hash, role, created_at) VALUES (?1, ?2, ?3, ?4, 'student', ?5)",
            libsql::params![name.clone(), email.clone(), phone, auth::hash_password(password), db::now()],
        )
        .await;
    match result {
        Ok(_) => {
            let uid = db::scalar_params(
                conn,
                "SELECT id FROM users WHERE email = ?1",
                libsql::params![email.clone()],
            )
            .await
            .unwrap_or(0);
            let session = Session {
                uid,
                email,
                role: "student".into(),
            };
            let response = axum::response::Response::builder()
                .status(axum::http::StatusCode::OK)
                .header("Content-Type", "application/json")
                .header("Set-Cookie", auth::session_cookie(&session))
                .body(axum::body::Body::from(
                    serde_json::to_vec(&json!({ "ok": true, "user": { "id": session.uid, "name": name, "email": session.email, "role": "student" } }))
                        .expect("serializable"),
                ))
                .expect("static response parts");
            Ok(Response::new(response))
        }
        Err(_) => error_json(503, "Storage unavailable — please try again shortly."),
    }
}

/// POST /api/auth/login — students and admins.
pub async fn auth_login(LaravelJson(body): LaravelJson<Json>) -> laravel::Result<Response> {
    let email = body["email"].as_str().unwrap_or("").trim().to_lowercase();
    let password = body["password"].as_str().unwrap_or("");
    let conn = db::conn().await;
    let user = db::select_one_json(
        conn,
        "SELECT id, name, email, password_hash, role FROM users WHERE email = ?1",
        libsql::params![email.clone()],
    )
    .await;
    let user = match user {
        Ok(Some(user)) => user,
        Ok(None) => return error_json(401, "Wrong email or password."),
        Err(_) => return error_json(503, "Storage unavailable — please try again shortly."),
    };
    let stored = user["password_hash"].as_str().unwrap_or("");
    if !auth::verify_password(password, stored) {
        return error_json(401, "Wrong email or password.");
    }
    let session = Session {
        uid: user["id"].as_i64().unwrap_or(0),
        email: user["email"].as_str().unwrap_or("").to_string(),
        role: user["role"].as_str().unwrap_or("student").to_string(),
    };
    let payload = json!({
        "ok": true,
        "user": { "id": session.uid, "name": user["name"], "email": session.email, "role": session.role }
    });
    let response = axum::response::Response::builder()
        .status(axum::http::StatusCode::OK)
        .header("Content-Type", "application/json")
        .header("Set-Cookie", auth::session_cookie(&session))
        .body(axum::body::Body::from(
            serde_json::to_vec(&payload).expect("serializable"),
        ))
        .expect("static response parts");
    Ok(Response::new(response))
}

/// POST /api/auth/logout — clears the session cookie.
pub async fn auth_logout() -> laravel::Result<Response> {
    let response = axum::response::Response::builder()
        .status(axum::http::StatusCode::OK)
        .header("Content-Type", "application/json")
        .header("Set-Cookie", auth::cleared_cookie())
        .body(axum::body::Body::from(br#"{"ok":true}"#.to_vec()))
        .expect("static response parts");
    Ok(Response::new(response))
}

/// POST /api/enroll — a signed-in student requests a seat in a course.
pub async fn enroll(headers: HeaderMap, LaravelJson(body): LaravelJson<Json>) -> laravel::Result<Response> {
    let Some(session) = auth::session_from_headers(&headers) else {
        return error_json(401, "Please log in to the Student Portal first.");
    };
    let course_key = body["courseKey"].as_str().unwrap_or("").to_string();
    let mode = body["mode"].as_str().unwrap_or("online").to_string();
    if course_key.len() < 2 {
        return error_json(400, "Select a course and mode.");
    }
    let conn = db::conn().await;
    let known = db::scalar_params(
        conn,
        "SELECT COUNT(*) FROM courses WHERE key = ?1",
        libsql::params![course_key.clone()],
    )
    .await
    .unwrap_or(0);
    if known == 0 {
        return error_json(404, "Unknown course.");
    }
    let dupe = db::scalar_params(
        conn,
        "SELECT COUNT(*) FROM enrollments WHERE user_id = ?1 AND course_key = ?2",
        libsql::params![session.uid, course_key.clone()],
    )
    .await
    .unwrap_or(0);
    if dupe > 0 {
        return ok_json(200, json!({ "ok": true, "dupe": true }));
    }
    let result = conn
        .execute(
            "INSERT INTO enrollments (user_id, course_key, mode, status, created_at) VALUES (?1, ?2, ?3, 'pending', ?4)",
            libsql::params![session.uid, course_key, mode, db::now()],
        )
        .await;
    match result {
        Ok(_) => ok_json(200, json!({ "ok": true })),
        Err(_) => error_json(503, "Storage unavailable — please try again shortly."),
    }
}

/// The admin guard: every /api/admin handler starts here.
fn require_admin(headers: &HeaderMap) -> Option<Session> {
    auth::is_admin(headers)
}

/// GET /api/admin/stats
pub async fn admin_stats(headers: HeaderMap) -> laravel::Result<Response> {
    if require_admin(&headers).is_none() {
        return error_json(401, "Admin session required.");
    }
    ok_json(200, json!({ "ok": true, "stats": db::admin_stats().await }))
}

/// GET /api/admin/lists
pub async fn admin_lists(headers: HeaderMap) -> laravel::Result<Response> {
    if require_admin(&headers).is_none() {
        return error_json(401, "Admin session required.");
    }
    ok_json(200, json!({ "ok": true, "lists": db::admin_lists().await }))
}

/// PATCH /api/admin/leads/{id} — move a lead through the pipeline.
pub async fn admin_lead(
    headers: HeaderMap,
    Params(id): Params<i64>,
    LaravelJson(body): LaravelJson<Json>,
) -> laravel::Result<Response> {
    let Some(session) = require_admin(&headers) else {
        return error_json(401, "Admin session required.");
    };
    let status = body["status"].as_str().unwrap_or("");
    if !["new", "contacted", "converted", "closed"].contains(&status) {
        return error_json(400, "Invalid status");
    }
    let conn = db::conn().await;
    conn.execute(
        "UPDATE leads SET status = ?1 WHERE id = ?2",
        libsql::params![status, id],
    )
    .await
    .ok();
    db::audit(
        conn,
        &session.email,
        "lead.status",
        "lead",
        Some(id.to_string()),
        Some(format!("→ {status}")),
    )
    .await;
    ok_json(200, json!({ "ok": true }))
}

/// PATCH /api/admin/enrollments/{id}
pub async fn admin_enrollment(
    headers: HeaderMap,
    Params(id): Params<i64>,
    LaravelJson(body): LaravelJson<Json>,
) -> laravel::Result<Response> {
    let Some(session) = require_admin(&headers) else {
        return error_json(401, "Admin session required.");
    };
    let status = body["status"].as_str().unwrap_or("");
    if !["pending", "active", "completed"].contains(&status) {
        return error_json(400, "Invalid status");
    }
    let conn = db::conn().await;
    conn.execute(
        "UPDATE enrollments SET status = ?1 WHERE id = ?2",
        libsql::params![status, id],
    )
    .await
    .ok();
    db::audit(
        conn,
        &session.email,
        "enrollment.status",
        "enrollment",
        Some(id.to_string()),
        Some(format!("→ {status}")),
    )
    .await;
    ok_json(200, json!({ "ok": true }))
}

/// POST /api/admin/certificates — issue and sign a new certificate.
pub async fn admin_certificates(headers: HeaderMap, LaravelJson(body): LaravelJson<Json>) -> laravel::Result<Response> {
    let Some(session) = require_admin(&headers) else {
        return error_json(401, "Admin session required.");
    };
    let student_name = body["studentName"].as_str().unwrap_or("").trim().to_string();
    let course_title = body["courseTitle"].as_str().unwrap_or("").trim().to_string();
    if student_name.len() < 2 || course_title.len() < 2 {
        return error_json(400, "Student name and program are required.");
    }
    let conn = db::conn().await;
    let mut cert_id = String::new();
    for _ in 0..8 {
        let candidate = format!(
            "WDS-{}-{}",
            2026,
            1000 + (db::scalar(
                conn,
                "SELECT (CAST((strftime('%s','now')) AS INTEGER) * 7919 + 104729) % 9000"
            )
            .await
            .unwrap_or(0) as i64)
        );
        let taken = db::scalar_params(
            conn,
            "SELECT COUNT(*) FROM certificates WHERE cert_id = ?1",
            libsql::params![candidate.clone()],
        )
        .await
        .unwrap_or(0);
        if taken == 0 {
            cert_id = candidate;
            break;
        }
    }
    if cert_id.is_empty() {
        return error_json(500, "Could not allocate a certificate ID.");
    }
    let result = conn
        .execute(
            "INSERT INTO certificates (cert_id, student_name, course_title, signed_by, status, issued_on, created_at) VALUES (?1, ?2, ?3, 'Sir Ozair Sharif', 'active', ?4, ?5)",
            libsql::params![cert_id.clone(), student_name.clone(), course_title.clone(), db::issued_today(), db::now()],
        )
        .await;
    match result {
        Ok(_) => {
            db::audit(
                conn,
                &session.email,
                "certificate.issue",
                "certificate",
                Some(cert_id.clone()),
                Some(format!("{student_name} — {course_title}")),
            )
            .await;
            ok_json(200, json!({ "ok": true, "certId": cert_id }))
        }
        Err(_) => error_json(503, "Storage unavailable — please try again shortly."),
    }
}

/// PATCH /api/admin/certificates/{id} — revoke or restore a record.
pub async fn admin_certificate(
    headers: HeaderMap,
    Params(id): Params<i64>,
    LaravelJson(body): LaravelJson<Json>,
) -> laravel::Result<Response> {
    let Some(session) = require_admin(&headers) else {
        return error_json(401, "Admin session required.");
    };
    let status = body["status"].as_str().unwrap_or("");
    if !["active", "revoked"].contains(&status) {
        return error_json(400, "Invalid status");
    }
    let conn = db::conn().await;
    conn.execute(
        "UPDATE certificates SET status = ?1 WHERE id = ?2",
        libsql::params![status, id],
    )
    .await
    .ok();
    db::audit(
        conn,
        &session.email,
        "certificate.status",
        "certificate",
        Some(id.to_string()),
        Some(format!("→ {status}")),
    )
    .await;
    ok_json(200, json!({ "ok": true }))
}

/// POST /api/admin/posts — publish a new playbook from the CMS.
pub async fn admin_posts(headers: HeaderMap, LaravelJson(body): LaravelJson<Json>) -> laravel::Result<Response> {
    let Some(session) = require_admin(&headers) else {
        return error_json(401, "Admin session required.");
    };
    let title = body["title"].as_str().unwrap_or("").trim().to_string();
    let slug = body["slug"].as_str().unwrap_or("").trim().to_lowercase();
    if title.len() < 4
        || slug.len() < 3
        || !slug
            .chars()
            .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-')
    {
        return error_json(400, "A title and a lowercase-with-dashes slug are required.");
    }
    let conn = db::conn().await;
    let taken = db::scalar_params(
        conn,
        "SELECT COUNT(*) FROM posts WHERE slug = ?1",
        libsql::params![slug.clone()],
    )
    .await
    .unwrap_or(0);
    if taken > 0 {
        return error_json(409, "A post with this slug already exists.");
    }
    let meta = body["meta"].as_str().unwrap_or("").to_string();
    let cat = body["cat"].as_str().unwrap_or("seo").to_string();
    let minutes = body["readMinutes"].as_i64().unwrap_or(6);
    let result = conn
        .execute(
            "INSERT INTO posts (key, slug, title, meta, lead, body_html, bullets_html, cat, read_minutes, published, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)",
            libsql::params![slug.clone(), slug.clone(), title.clone(), meta, body["lead"].as_str(), body["bodyHtml"].as_str(), body["bulletsHtml"].as_str(), cat, minutes, body["published"].as_bool().unwrap_or(true) as i64, db::now()],
        )
        .await;
    match result {
        Ok(_) => {
            db::audit(
                conn,
                &session.email,
                "post.create",
                "post",
                Some(slug.clone()),
                Some(title.clone()),
            )
            .await;
            ok_json(200, json!({ "ok": true, "slug": slug.clone() }))
        }
        Err(_) => error_json(500, "Insert failed"),
    }
}

/// PATCH /api/admin/posts/{id} — edit, publish, or delete (`__delete: true`).
pub async fn admin_post(
    headers: HeaderMap,
    Params(id): Params<i64>,
    LaravelJson(body): LaravelJson<Json>,
) -> laravel::Result<Response> {
    let Some(session) = require_admin(&headers) else {
        return error_json(401, "Admin session required.");
    };
    let conn = db::conn().await;
    if body["__delete"] == json!(true) {
        conn.execute("DELETE FROM posts WHERE id = ?1", libsql::params![id])
            .await
            .ok();
        db::audit(conn, &session.email, "post.delete", "post", Some(id.to_string()), None).await;
        return ok_json(200, json!({ "ok": true }));
    }
    let updates: Vec<(&str, Json)> = vec![
        ("title", body["title"].clone()),
        ("meta", body["meta"].clone()),
        ("lead", body["lead"].clone()),
        ("body_html", body["bodyHtml"].clone()),
        ("bullets_html", body["bulletsHtml"].clone()),
        ("cat", body["cat"].clone()),
        ("read_minutes", body["readMinutes"].clone()),
        (
            "published",
            body["published"]
                .as_bool()
                .map(|b| json!(b as i64))
                .unwrap_or(Json::Null),
        ),
    ];
    let mut sets = Vec::new();
    let mut args: Vec<libsql::Value> = Vec::new();
    for (column, value) in updates {
        if value.is_null() {
            continue;
        }
        args.push(json_to_value(&value));
        sets.push(format!("{column} = ?{}", args.len()));
    }
    if sets.is_empty() {
        return error_json(400, "Nothing to update");
    }
    args.push(libsql::Value::Integer(id));
    let sql = format!("UPDATE posts SET {} WHERE id = ?{}", sets.join(", "), args.len());
    conn.execute(&sql, libsql::params_from_iter(args)).await.ok();
    db::audit(
        conn,
        &session.email,
        "post.update",
        "post",
        Some(id.to_string()),
        Some(sets.join(",")),
    )
    .await;
    ok_json(200, json!({ "ok": true }))
}

/// PATCH /api/admin/courses/{id} — edit catalog content from the CMS.
pub async fn admin_course(
    headers: HeaderMap,
    Params(id): Params<i64>,
    LaravelJson(body): LaravelJson<Json>,
) -> laravel::Result<Response> {
    let Some(session) = require_admin(&headers) else {
        return error_json(401, "Admin session required.");
    };
    let conn = db::conn().await;
    let mut sets = Vec::new();
    let mut args: Vec<libsql::Value> = Vec::new();
    let simple: [(&str, &str); 7] = [
        ("title", "title"),
        ("descr", "desc"),
        ("fee", "fee"),
        ("original_fee", "originalFee"),
        ("lessons", "lessons"),
        ("weeks", "weeks"),
        ("published", "published"),
    ];
    for (column, key) in simple {
        let value = &body[key];
        if value.is_null() {
            continue;
        }
        if column == "published" {
            args.push(libsql::Value::Integer(value.as_bool().unwrap_or(true) as i64));
        } else {
            args.push(json_to_value(value));
        }
        sets.push(format!("{column} = ?{}", args.len()));
    }
    if let Some(modules) = body["modules"].as_array() {
        let cleaned: Vec<Json> = modules
            .iter()
            .filter(|m| m["t"].as_str().map(|t| !t.trim().is_empty()).unwrap_or(false))
            .map(|m| json!({ "t": m["t"].as_str().unwrap_or("").trim(), "d": m["d"].as_str().unwrap_or("").trim() }))
            .collect();
        args.push(libsql::Value::Text(
            cleaned
                .last()
                .map(|_| serde_json::to_string(&cleaned).unwrap_or_default())
                .unwrap_or_default(),
        ));
        sets.push(format!("modules = ?{}", args.len()));
    }
    if sets.is_empty() {
        return error_json(400, "Nothing to update");
    }
    args.push(libsql::Value::Integer(id));
    let sql = format!("UPDATE courses SET {} WHERE id = ?{}", sets.join(", "), args.len());
    conn.execute(&sql, libsql::params_from_iter(args)).await.ok();
    db::audit(
        conn,
        &session.email,
        "course.update",
        "course",
        Some(id.to_string()),
        Some(sets.join(",")),
    )
    .await;
    ok_json(200, json!({ "ok": true }))
}

fn json_to_value(value: &Json) -> libsql::Value {
    match value {
        Json::Null => libsql::Value::Null,
        Json::Bool(b) => libsql::Value::Integer(*b as i64),
        Json::Number(n) => {
            if let Some(i) = n.as_i64() {
                libsql::Value::Integer(i)
            } else {
                libsql::Value::Real(n.as_f64().unwrap_or(0.0))
            }
        }
        Json::String(s) => libsql::Value::Text(s.clone()),
        other => libsql::Value::Text(other.to_string()),
    }
}

use laravel::routing::Params;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn json_values_map_to_sql() {
        assert_eq!(json_to_value(&json!("x")), libsql::Value::Text("x".into()));
        assert_eq!(json_to_value(&json!(5)), libsql::Value::Integer(5));
        assert_eq!(json_to_value(&json!(true)), libsql::Value::Integer(1));
    }
}
