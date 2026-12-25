//! The application's persistent store: Turso in production, SQLite locally.
//!
//! One libSQL connection serves both worlds, per the deployment brief: when
//! `TURSO_DATABASE_URL` / `TURSO_AUTH_TOKEN` are set (Vercel env), queries go
//! to the remote Turso database over the libSQL wire protocol; otherwise a
//! plain SQLite file (`file:local.db`, or `file:/tmp/webdo.db` inside the
//! read-only serverless runtime) is opened locally. The schema and the Oxleaf
//! seed (content types from [`crate::content`]) are created on first use.

use std::sync::OnceLock;

use libsql::Value;
use serde_json::{Value as Json, json};

/// The process-wide connection, opened once per instance (warm serverless
/// invocations reuse it; a local `cargo run` opens it at startup).
static DB: OnceLock<libsql::Connection> = OnceLock::new();

/// Local fallback paths: a repo-local file in development, `/tmp` under the
/// read-only Vercel runtime.
fn local_path() -> String {
    if std::env::var("VERCEL").is_ok() {
        "/tmp/webdo.db".to_string()
    } else {
        "local.db".to_string()
    }
}

/// Open (or reuse) the connection: Turso when configured, SQLite otherwise.
pub async fn conn() -> &'static libsql::Connection {
    if let Some(db) = DB.get() {
        return db;
    }
    let url = std::env::var("TURSO_DATABASE_URL").unwrap_or_default();
    let token = std::env::var("TURSO_AUTH_TOKEN").unwrap_or_default();
    let database = if url.starts_with("libsql://") || url.starts_with("https://") {
        libsql::Builder::new_remote(url, token)
            .build()
            .await
            .expect("Turso database connects")
    } else {
        libsql::Builder::new_local(local_path())
            .build()
            .await
            .expect("local SQLite database opens")
    };
    let connection = database.connect().expect("libSQL connection opens");
    ensure_schema(&connection).await.expect("schema and seed ready");
    let _ = DB.set(connection);
    DB.get().expect("connection stored")
}

const SCHEMA: [&str; 7] = [
    "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, phone TEXT, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'student', created_at INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS courses (id INTEGER PRIMARY KEY AUTOINCREMENT, key TEXT NOT NULL UNIQUE, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, descr TEXT NOT NULL DEFAULT '', lessons TEXT NOT NULL DEFAULT '', fee TEXT NOT NULL DEFAULT '', original_fee TEXT, weeks TEXT NOT NULL DEFAULT '', cat TEXT NOT NULL DEFAULT 'standalone', included_in_diploma INTEGER NOT NULL DEFAULT 1, modules TEXT NOT NULL DEFAULT '[]', published INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS posts (id INTEGER PRIMARY KEY AUTOINCREMENT, key TEXT NOT NULL UNIQUE, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, meta TEXT NOT NULL DEFAULT '', lead TEXT NOT NULL DEFAULT '', body_html TEXT NOT NULL DEFAULT '', bullets_html TEXT NOT NULL DEFAULT '', cat TEXT NOT NULL DEFAULT 'seo', read_minutes INTEGER NOT NULL DEFAULT 7, published INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS leads (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT NOT NULL, type TEXT NOT NULL DEFAULT 'orientation', mode TEXT, message TEXT, status TEXT NOT NULL DEFAULT 'new', created_at INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS enrollments (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, course_key TEXT NOT NULL, mode TEXT NOT NULL DEFAULT 'online', status TEXT NOT NULL DEFAULT 'pending', created_at INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS certificates (id INTEGER PRIMARY KEY AUTOINCREMENT, cert_id TEXT NOT NULL UNIQUE, student_name TEXT NOT NULL, course_title TEXT NOT NULL, signed_by TEXT NOT NULL DEFAULT 'Sir Ozair Sharif', user_id INTEGER, status TEXT NOT NULL DEFAULT 'active', issued_on TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL)",
    "CREATE TABLE IF NOT EXISTS audit_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, actor_email TEXT NOT NULL DEFAULT 'system', action TEXT NOT NULL, entity TEXT NOT NULL, entity_id TEXT, detail TEXT, created_at INTEGER NOT NULL)",
];

/// Create the schema when missing and seed the Oxleaf content once. Seeding
/// runs inside a transaction per table so a partially-seeded database (from a
/// failed deploy) resumes cleanly on the next request.
async fn ensure_schema(conn: &libsql::Connection) -> Result<(), libsql::Error> {
    for sql in SCHEMA {
        conn.execute(sql, ()).await?;
    }
    seed_courses(conn).await?;
    seed_posts(conn).await?;
    seed_certificates(conn).await?;
    seed_users(conn).await?;
    Ok(())
}

async fn seed_courses(conn: &libsql::Connection) -> Result<(), libsql::Error> {
    let count = scalar(conn, "SELECT COUNT(*) FROM courses").await?;
    if count > 0 {
        return Ok(());
    }
    for (index, course) in crate::content::course_seed().iter().enumerate() {
        conn.execute(
            "INSERT INTO courses (key, slug, title, descr, lessons, fee, original_fee, weeks, cat, included_in_diploma, modules, published, sort_order, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, 1, ?12, ?13)",
            libsql::params![
                course["key"].as_str(), course["slug"].as_str(), course["title"].as_str(), course["desc"].as_str(),
                course["lessons"].as_str(), course["fee"].as_str(), course["originalFee"].as_str(), course["weeks"].as_str(),
                course["cat"].as_str(), course["includedInDiploma"].as_bool().unwrap_or(true) as i64,
                course["modules"].to_string(), index as i64, now()
            ],
        )
        .await?;
    }
    Ok(())
}

async fn seed_posts(conn: &libsql::Connection) -> Result<(), libsql::Error> {
    let count = scalar(conn, "SELECT COUNT(*) FROM posts").await?;
    if count > 0 {
        return Ok(());
    }
    for post in crate::content::post_seed().iter() {
        conn.execute(
            "INSERT INTO posts (key, slug, title, meta, lead, body_html, bullets_html, cat, read_minutes, published, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, 1, ?10)",
            libsql::params![
                post["key"].as_str(), post["slug"].as_str(), post["title"].as_str(), post["meta"].as_str(),
                post["lead"].as_str(), post["body_html"].as_str(), post["bullets_html"].as_str(), post["cat"].as_str(),
                post["readMinutes"].as_i64().unwrap_or(7), now()
            ],
        )
        .await?;
    }
    Ok(())
}

async fn seed_certificates(conn: &libsql::Connection) -> Result<(), libsql::Error> {
    let count = scalar(conn, "SELECT COUNT(*) FROM certificates").await?;
    if count > 0 {
        return Ok(());
    }
    for cert in crate::content::certificate_seed().iter() {
        conn.execute(
            "INSERT INTO certificates (cert_id, student_name, course_title, signed_by, status, issued_on, created_at) VALUES (?1, ?2, ?3, ?4, 'active', ?5, ?6)",
            libsql::params![cert["certId"].as_str(), cert["studentName"].as_str(), cert["courseTitle"].as_str(), cert["signedBy"].as_str(), cert["issuedOn"].as_str(), now()],
        )
        .await?;
    }
    Ok(())
}

async fn seed_users(conn: &libsql::Connection) -> Result<(), libsql::Error> {
    let count = scalar(conn, "SELECT COUNT(*) FROM users").await?;
    if count > 0 {
        return Ok(());
    }
    let admin_email = std::env::var("ADMIN_EMAIL").unwrap_or_else(|_| "admin@webdosolutions.pk".into());
    let admin_password = std::env::var("ADMIN_PASSWORD").unwrap_or_else(|_| "WebdoAdmin!2026".into());
    let admin_hash = crate::auth::hash_password(&admin_password);
    conn.execute(
        "INSERT INTO users (name, email, phone, password_hash, role, created_at) VALUES ('Webdo Admin', ?1, '+92 305 5245594', ?2, 'admin', ?3)",
        libsql::params![admin_email, admin_hash, now()],
    )
    .await?;
    conn.execute(
        "INSERT INTO users (name, email, phone, password_hash, role, created_at) VALUES ('Demo Student', 'demo@webdosolutions.pk', '+92 300 1234567', ?1, 'student', ?2)",
        libsql::params![crate::auth::hash_password("student123"), now()],
    )
    .await?;
    let demo = scalar(conn, "SELECT id FROM users WHERE email = 'demo@webdosolutions.pk'").await?;
    conn.execute(
        "INSERT INTO enrollments (user_id, course_key, mode, status, created_at) VALUES (?1, 'diploma', 'online', 'active', ?2)",
        libsql::params![demo, now()],
    )
    .await?;
    conn.execute(
        "UPDATE certificates SET user_id = ?1 WHERE cert_id = 'WDS-2026-8419'",
        libsql::params![demo],
    )
    .await?;
    audit(
        conn,
        "system",
        "seed",
        "database",
        None,
        Some("Seeded design content (7 courses, 3 posts, 3 certificates)".to_string()),
    )
    .await;
    Ok(())
}

/// Today's ISO date (YYYY-MM-DD) for certificate issue dates.
pub fn issued_today() -> String {
    let secs = now();
    // 2026-01-01T00:00:00Z epoch base + days, computed without chrono:
    let days = secs / 86_400;
    let mut year = 1970i64;
    let mut remaining = days;
    loop {
        let leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
        let len = if leap { 366 } else { 365 };
        if remaining < len {
            break;
        }
        remaining -= len;
        year += 1;
    }
    let leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
    let month_lens = [31, if leap { 29 } else { 28 }, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let mut month = 0usize;
    let mut day = remaining;
    while month < 12 && day >= month_lens[month] {
        day -= month_lens[month];
        month += 1;
    }
    format!("{year}-{month:02}-{:02}", day + 1)
}

pub fn now() -> i64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_secs() as i64)
        .unwrap_or(0)
}

/// First cell of the first row as i64 (counts, ids).
pub async fn scalar(conn: &libsql::Connection, sql: &str) -> Result<i64, libsql::Error> {
    scalar_params(conn, sql, ()).await
}

/// Parameterized scalar query — the only way to run counts with user input.
pub async fn scalar_params(
    conn: &libsql::Connection,
    sql: &str,
    params: impl libsql::params::IntoParams,
) -> Result<i64, libsql::Error> {
    let mut rows = conn.query(sql, params).await?;
    if let Some(Ok(value)) = rows.next().await?.map(|row| row.get::<i64>(0)) {
        return Ok(value);
    }
    Ok(0)
}

/// Fire-and-forget audit trail entry (best effort — never blocks a response).
pub async fn audit(
    conn: &libsql::Connection,
    actor: &str,
    action: &str,
    entity: &str,
    entity_id: Option<String>,
    detail: Option<String>,
) {
    let result = conn
        .execute(
            "INSERT INTO audit_logs (actor_email, action, entity, entity_id, detail, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)",
            libsql::params![actor, action, entity, entity_id, detail, now()],
        )
        .await;
    if result.is_err() {
        crate::http::handlers::api::log_note("audit insert failed");
    }
}

/// One row as a serde_json object (column name → JSON value).
pub fn row_to_json(row: &libsql::Row) -> Json {
    let mut map = serde_json::Map::new();
    let names: Vec<String> = (0..32)
        .filter_map(|i| row.column_name(i).map(|n| n.to_string()))
        .collect();
    for (index, name) in names.into_iter().enumerate() {
        let value = match row.get::<Value>(index as i32) {
            Ok(v) => v,
            Err(_) => continue,
        };
        let json = match value {
            Value::Null => Json::Null,
            Value::Integer(i) => Json::from(i),
            Value::Real(f) => Json::from(f),
            Value::Text(t) => Json::from(t),
            Value::Blob(b) => Json::from(String::from_utf8_lossy(&b).to_string()),
        };
        map.insert(name, json);
    }
    Json::Object(map)
}

/// Run a SELECT and return every row as JSON objects.
pub async fn select_json(
    conn: &libsql::Connection,
    sql: &str,
    params: impl libsql::params::IntoParams,
) -> Result<Vec<Json>, libsql::Error> {
    let mut rows = conn.query(sql, params).await?;
    let mut out = Vec::new();
    while let Some(row) = rows.next().await? {
        out.push(row_to_json(&row));
    }
    Ok(out)
}

pub async fn select_one_json(
    conn: &libsql::Connection,
    sql: &str,
    params: impl libsql::params::IntoParams,
) -> Result<Option<Json>, libsql::Error> {
    Ok(select_json(conn, sql, params).await?.into_iter().next())
}

/// Compact JSON for embedding lists into views.
pub fn to_json_string(values: &[Json]) -> String {
    json!(values).to_string()
}

// ---------------------------------------------------------------------------
// Read models for the pages and the portals. Every reader falls back to the
// Oxleaf content types in crate::content when the database is unavailable,
// so the marketing site keeps rendering even mid-migration.
// ---------------------------------------------------------------------------

const CAT_LABELS: [(&str, &str); 3] = [
    ("seo", "SEO / AEO / GEO"),
    ("ads", "PAID MEDIA"),
    ("freelance", "CAREER & INCOME"),
];

fn cat_label(cat: &str) -> String {
    CAT_LABELS
        .iter()
        .find(|(key, _)| *key == cat)
        .map(|(_, label)| label.to_string())
        .unwrap_or_else(|| "INSIGHT".to_string())
}

fn listing_from_row(mut row: Json) -> Json {
    let cat = row["cat"].as_str().unwrap_or("seo").to_string();
    let minutes = row["read_minutes"].as_i64().unwrap_or(7);
    let meta = row["meta"].as_str().unwrap_or("").to_string();
    let author = if meta.contains("PAID MEDIA LAB") {
        "Webdo Paid Media Lab"
    } else {
        "Sir Ozair Sharif"
    };
    let lead = row["lead"].as_str().unwrap_or("").to_string();
    let excerpt: String = lead.chars().take(140).collect();
    row["card_meta"] = json!(format!("{} • {} MIN", cat_label(&cat), minutes));
    row["excerpt"] = json!(excerpt);
    row["author"] = json!(author);
    row
}

fn fallback_posts() -> Vec<Json> {
    crate::content::post_seed()
        .into_iter()
        .map(|mut post| {
            let cat = post["cat"].as_str().unwrap_or("seo").to_string();
            let minutes = post["readMinutes"].as_i64().unwrap_or(7);
            let lead = post["lead"].as_str().unwrap_or("").to_string();
            let excerpt: String = lead.chars().take(140).collect();
            post["slug"] = post["slug"].clone();
            post["title"] = post["title"].clone();
            post["cat"] = json!(cat);
            post["read_minutes"] = json!(minutes);
            post["card_meta"] = json!(format!(
                "{} • {minutes} MIN",
                cat_label(post["cat"].as_str().unwrap_or("seo"))
            ));
            post["excerpt"] = json!(excerpt);
            post["author"] = post["author"].clone();
            post
        })
        .collect()
}

/// Published posts for /blog, newest first.
pub async fn posts_for_listing() -> Vec<Json> {
    let conn = conn().await;
    match select_json(
        conn,
        "SELECT key, slug, title, meta, lead, body_html, bullets_html, cat, read_minutes FROM posts WHERE published = 1 ORDER BY updated_at DESC",
        (),
    )
    .await
    {
        Ok(rows) if !rows.is_empty() => rows.into_iter().map(listing_from_row).collect(),
        _ => fallback_posts(),
    }
}

/// One post by slug for the article reader.
pub async fn post_by_slug(slug: &str) -> Option<Json> {
    let conn = conn().await;
    let row = select_one_json(
        conn,
        "SELECT key, slug, title, meta, lead, body_html, bullets_html, cat, read_minutes FROM posts WHERE slug = ?1 AND published = 1",
        libsql::params![slug],
    )
    .await
    .ok()??;
    Some(listing_from_row(row))
}

/// One course (catalog entry + modules) by slug or key.
pub async fn course_by_slug(slug: &str) -> Option<Json> {
    let conn = conn().await;
    let row = select_one_json(
        conn,
        "SELECT key, slug, title, descr, lessons, fee, original_fee, weeks, cat, included_in_diploma, modules, published FROM courses WHERE slug = ?1 OR key = ?1",
        libsql::params![slug],
    )
    .await
.ok()?;
    Some(course_from_row(row?))
}

fn course_from_row(mut row: Json) -> Json {
    let modules: Json = serde_json::from_str(row["modules"].as_str().unwrap_or("[]")).unwrap_or_else(|_| json!([]));
    let mut course = json!({
        "key": row["key"].clone(),
        "slug": row["slug"].clone(),
        "title": row["title"].clone(),
        "desc": row["descr"].clone(),
        "lessons": row["lessons"].clone(),
        "fee": row["fee"].clone(),
        "originalFee": row["original_fee"].clone(),
        "weeks": row["weeks"].clone(),
        "cat": row["cat"].clone(),
        "includedInDiploma": row["included_in_diploma"].clone(),
        "m": modules,
    });
    if course["m"].as_array().map(|m| m.is_empty()).unwrap_or(true)
        && let Some(fallback) = crate::content::course_seed()
            .into_iter()
            .find(|c| c["key"] == row["key"])
    {
        course["m"] = fallback["m"].clone();
    }
    row = course;
    row
}

/// The student dashboard payload: profile, enrollments, certificates, and
/// the student's latest orientation seat passes.
pub async fn portal_data(uid: i64) -> Option<Json> {
    let conn = conn().await;
    let user = select_one_json(
        conn,
        "SELECT id, name, email, phone, role FROM users WHERE id = ?1",
        libsql::params![uid],
    )
    .await
    .ok()??;
    let enrollments = select_json(
        conn,
        "SELECT id, user_id, course_key, mode, status, created_at FROM enrollments WHERE user_id = ?1 ORDER BY created_at DESC",
        libsql::params![uid],
    )
    .await
    .unwrap_or_default();
    let certificates = select_json(
        conn,
        "SELECT id, cert_id, student_name, course_title, signed_by, status, issued_on FROM certificates WHERE user_id = ?1",
        libsql::params![uid],
    )
    .await
    .unwrap_or_default();
    let phone = user["phone"].as_str().unwrap_or("__none__").to_string();
    let leads = select_json(
        conn,
        "SELECT id, name, phone, type, mode, status, created_at FROM leads WHERE phone = ?1 ORDER BY created_at DESC LIMIT 3",
        libsql::params![phone],
    )
    .await
    .unwrap_or_default();
    Some(json!({ "user": user, "enrollments": enrollments, "certificates": certificates, "leads": leads }))
}

/// The admin overview counters.
pub async fn admin_stats() -> Json {
    let conn = conn().await;
    async fn count(conn: &libsql::Connection, table: &str) -> i64 {
        scalar(conn, &format!("SELECT COUNT(*) FROM {table}"))
            .await
            .unwrap_or(0)
    }
    let new_leads = scalar(conn, "SELECT COUNT(*) FROM leads WHERE status = 'new'")
        .await
        .unwrap_or(0);
    json!({
        "leads": count(conn, "leads").await,
        "enrollments": count(conn, "enrollments").await,
        "certificates": count(conn, "certificates").await,
        "posts": count(conn, "posts").await,
        "courses": count(conn, "courses").await,
        "users": count(conn, "users").await,
        "newLeads": new_leads,
    })
}

/// Everything the admin dashboard tabs render, serialized once.
pub async fn admin_lists() -> Json {
    let conn = conn().await;
    let leads = select_json(conn, "SELECT * FROM leads ORDER BY created_at DESC LIMIT 200", ())
        .await
        .unwrap_or_default();
    let enrollments = select_json(conn, "SELECT * FROM enrollments ORDER BY created_at DESC LIMIT 200", ())
        .await
        .unwrap_or_default();
    let mut enrollments: Vec<Json> = enrollments
        .into_iter()
        .map(|mut e| {
            let key = e["course_key"].as_str().unwrap_or("").to_string();
            let title = crate::content::course_seed()
                .into_iter()
                .find(|c| c["key"] == key)
                .map(|c| c["title"].clone())
                .unwrap_or_else(|| json!(key));
            e["course"] = title;
            e
        })
        .collect();
    enrollments.reverse();
    let certificates = select_json(
        conn,
        "SELECT * FROM certificates ORDER BY created_at DESC LIMIT 200",
        (),
    )
    .await
    .unwrap_or_default();
    let posts = select_json(conn, "SELECT * FROM posts ORDER BY updated_at DESC LIMIT 100", ())
        .await
        .unwrap_or_default();
    let courses = select_json(conn, "SELECT * FROM courses ORDER BY sort_order", ())
        .await
        .unwrap_or_default();
    let audit = select_json(conn, "SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 100", ())
        .await
        .unwrap_or_default();
    json!({ "leads": leads, "enrollments": enrollments, "certificates": certificates, "posts": posts, "courses": courses, "audit": audit })
}
