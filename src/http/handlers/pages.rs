use http::HeaderMap;
use laravel::prelude::*;
use laravel::routing::Params;
use laravel::view::View;
use serde_json::{Value as Json, json};

use crate::auth;
use crate::content;
use crate::db;

/// Shared view data: the Tailwind theme block, the interactive globals for
/// /js/app.js, and the page's JSON-LD structured data. Every value here is a
/// bare template key, so templates read `{{ tailwind_config | safe }}`,
/// `{{ course.title }}`, `{{ posts }}` directly.
fn page_data(path: &str, extra: Json) -> Json {
    let mut base = json!({
        "jsonld": content::jsonld(path),
        "tailwind_config": content::TAILWIND_CONFIG,
        "globals": content::view_globals(),
    });
    if let (Some(base_obj), Some(extra_obj)) = (base.as_object_mut(), extra.as_object()) {
        for (key, value) in extra_obj {
            base_obj.insert(key.clone(), value.clone());
        }
    }
    base
}

/// The homepage: the responsive 1280px flagship design.
pub async fn home() -> laravel::Result<View> {
    Ok(view("site::pages.home", page_data("/", json!({}))))
}

/// The 4-month diploma page.
pub async fn diploma() -> laravel::Result<View> {
    Ok(view("site::pages.diploma", page_data("/ai-diploma", json!({}))))
}

/// The full course catalog & B2B track page.
pub async fn courses() -> laravel::Result<View> {
    Ok(view("site::pages.courses", page_data("/courses", json!({}))))
}

/// Course detail pages: DB-backed content with the design's static fallback.
pub async fn course_detail(Params(slug): Params<String>) -> laravel::Result<View> {
    let course = course_by_slug(&slug).await;
    let path = format!("/courses/{slug}");
    Ok(view(
        "site::pages.course_detail",
        page_data(&path, json!({ "course": course })),
    ))
}

/// The job-based B2B marketing course page.
pub async fn b2b() -> laravel::Result<View> {
    Ok(view(
        "site::pages.b2b",
        page_data("/job-based-b2b-marketing-course", json!({})),
    ))
}

/// The free live orientation funnel.
pub async fn orientation() -> laravel::Result<View> {
    Ok(view("site::pages.orientation", page_data("/orientation", json!({}))))
}

/// Blog index: DB-backed posts with design-content fallback.
pub async fn blog() -> laravel::Result<View> {
    let posts = db::posts_for_listing().await;
    Ok(view("site::pages.blog", page_data("/blog", json!({ "posts": posts }))))
}

/// One article, DB-backed with fallback.
pub async fn blog_post(Params(slug): Params<String>) -> laravel::Result<View> {
    let post = db::post_by_slug(&slug)
        .await
        .unwrap_or_else(|| content::post_seed()[0].clone());
    let path = format!("/blog/{slug}");
    Ok(view("site::pages.blog_post", page_data(&path, json!({ "post": post }))))
}

/// About, campus and verification.
pub async fn about() -> laravel::Result<View> {
    Ok(view("site::pages.about", page_data("/about", json!({}))))
}

/// Public certificate verification utility.
pub async fn verify_certificate() -> laravel::Result<View> {
    Ok(view(
        "site::pages.verify_certificate",
        page_data("/verify-certificate", json!({})),
    ))
}

/// Privacy / terms / refund policy tabs.
pub async fn policies() -> laravel::Result<View> {
    let policy = content::policies()[0].clone();
    Ok(view(
        "site::pages.policies",
        page_data("/policies", json!({ "policy": policy })),
    ))
}

/// Student portal: shows the auth card for guests and the dashboard for
/// signed-in students.
pub async fn portal(headers: HeaderMap) -> laravel::Result<View> {
    let session = auth::session_from_headers(&headers);
    let payload = match session {
        None => json!({ "user": Json::Null, "data": Json::Null }),
        Some(session) => {
            let data = db::portal_data(session.uid).await;
            let user = data.as_ref().and_then(|d| d.get("user")).cloned().unwrap_or(Json::Null);
            json!({ "user": user, "data": data })
        }
    };
    Ok(view("site::pages.portal", page_data("/portal", payload)))
}

/// Admin control room: login card for non-admins, dashboard for admins.
pub async fn admin(headers: HeaderMap) -> laravel::Result<View> {
    let admin = auth::is_admin(&headers);
    let payload = match admin {
        None => json!({ "admin": Json::Null, "stats": Json::Null, "lists": Json::Null }),
        Some(session) => json!({
            "admin": json!({ "email": session.email }),
            "stats": db::admin_stats().await,
            "lists": db::admin_lists().await,
        }),
    };
    Ok(view("site::pages.admin", page_data("/admin", payload)))
}

/// The course record for a slug: the database copy when available, the
/// Oxleaf content type otherwise, so /courses/* never 404s on DB issues.
async fn course_by_slug(slug: &str) -> Json {
    if let Some(course) = db::course_by_slug(slug).await {
        return course;
    }
    content::course_seed()
        .into_iter()
        .find(|course| course["slug"] == *slug || course["key"] == *slug)
        .unwrap_or_else(|| content::course_seed()[0].clone())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn shared_data_carries_view_globals() {
        let data = page_data("/", json!({}));
        assert!(
            data["tailwind_config"]
                .as_str()
                .expect("config")
                .contains("light-primary")
        );
        assert_eq!(data["globals"]["courses"].as_array().expect("courses").len(), 7);
    }

    #[test]
    fn jsonld_tracks_the_page() {
        let data = page_data("/blog", json!({}));
        assert!(
            data["jsonld"]
                .as_str()
                .expect("jsonld")
                .contains("EducationalOrganization")
        );
    }

    #[test]
    fn page_data_merges_extras_at_the_top_level() {
        let data = page_data("/courses/x", json!({ "course": json!({"title": "AI Social"}) }));
        assert_eq!(data["course"]["title"], "AI Social");
    }
}
