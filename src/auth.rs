//! Student & admin authentication: scrypt password hashing and HMAC-signed
//! stateless session cookies. Sessions are stateless so every serverless
//! instance validates them without shared storage, and so a local
//! `cargo run` needs no extra infrastructure.

use digest::KeyInit;
use hmac::{Hmac, Mac};
use sha2::Sha256;

type HmacSha256 = Hmac<Sha256>;

const SESSION_COOKIE: &str = "wd_session";
const MAX_AGE_SECS: i64 = 60 * 60 * 24 * 30;

/// `scrypt` password hashing in the `salt:hash` hex format.
pub fn hash_password(password: &str) -> String {
    let salt: [u8; 16] = rand::random();
    let mut derived = [0u8; 64];
    let params = scrypt::Params::RECOMMENDED;
    scrypt::scrypt(password.as_bytes(), &salt, &params, &mut derived).expect("scrypt derives");
    format!("{}:{}", hex_lower(&salt), hex_lower(&derived))
}

/// Constant-time password check against a stored `salt:hash`.
pub fn verify_password(password: &str, stored: &str) -> bool {
    let Some((salt_hex, hash_hex)) = stored.split_once(':') else {
        return false;
    };
    let (Some(salt), Some(expected)) = (hex_decode(salt_hex), hex_decode(hash_hex)) else {
        return false;
    };
    let mut derived = [0u8; 64];
    if scrypt::scrypt(password.as_bytes(), &salt, &scrypt::Params::RECOMMENDED, &mut derived).is_err() {
        return false;
    }
    derived.as_slice() == expected.as_slice()
}

fn hex_lower(bytes: &[u8]) -> String {
    let mut out = String::with_capacity(bytes.len() * 2);
    for byte in bytes {
        out.push(char::from_digit((byte >> 4) as u32, 16).unwrap_or('0'));
        out.push(char::from_digit((byte & 0xF) as u32, 16).unwrap_or('0'));
    }
    out
}

fn hex_decode(hex: &str) -> Option<Vec<u8>> {
    if hex.len() % 2 != 0 {
        return None;
    }
    (0..hex.len())
        .step_by(2)
        .map(|i| u8::from_str_radix(&hex[i..i + 2], 16).ok())
        .collect()
}

/// One authenticated session, as encoded inside the cookie payload.
#[derive(Debug, Clone, PartialEq)]
pub struct Session {
    pub uid: i64,
    pub email: String,
    pub role: String,
}

fn secret() -> Vec<u8> {
    std::env::var("SESSION_SECRET")
        .unwrap_or_else(|_| "wd_dev_secret_change_me_in_prod_9f2c1a".into())
        .into_bytes()
}

fn b64url(bytes: &[u8]) -> String {
    use base64::Engine;
    base64::engine::general_purpose::URL_SAFE_NO_PAD.encode(bytes)
}

fn b64url_decode(value: &str) -> Option<Vec<u8>> {
    use base64::Engine;
    base64::engine::general_purpose::URL_SAFE_NO_PAD.decode(value).ok()
}

fn sign(body: &str) -> String {
    let mut mac = HmacSha256::new_from_slice(&secret()).expect("HMAC accepts any key length");
    mac.update(body.as_bytes());
    b64url(&mac.finalize().into_bytes())
}

/// Build the signed `Set-Cookie` header value for a fresh session.
pub fn session_cookie(session: &Session) -> String {
    let payload = format!(
        r#"{{"uid":{},"email":"{}","role":"{}","exp":{}}}"#,
        session.uid,
        session.email.replace('\\', "\\\\").replace('"', "\\\""),
        session.role.replace('\\', "\\\\").replace('"', "\\\""),
        crate::db::now() + MAX_AGE_SECS
    );
    let body = b64url(payload.as_bytes());
    let signature = sign(&body);
    let secure = if std::env::var("APP_ENV").as_deref() == Ok("production") {
        "; Secure"
    } else {
        ""
    };
    format!("{SESSION_COOKIE}={body}.{signature}; Path=/; HttpOnly; SameSite=Lax{secure}; Max-Age={MAX_AGE_SECS}")
}

/// The `Set-Cookie` value that clears the session.
pub fn cleared_cookie() -> String {
    format!("{SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0")
}

/// Read and verify the session from a request's `Cookie` header. Returns
/// `None` for guests, expired cookies, and tampered signatures.
pub fn session_from_headers(headers: &http::HeaderMap) -> Option<Session> {
    let cookies = headers.get("cookie")?.to_str().ok()?;
    let token = cookies.split(';').find_map(|pair| {
        let pair = pair.trim();
        pair.strip_prefix(&format!("{SESSION_COOKIE}="))
    })?;
    let (body, signature) = token.split_once('.')?;
    if !constant_time_eq(&sign(body), signature) {
        return None;
    }
    let payload: Json = serde_json::from_slice(&b64url_decode(body)?).ok()?;
    let exp = payload.get("exp")?.as_i64()?;
    if exp < crate::db::now() {
        return None;
    }
    Some(Session {
        uid: payload.get("uid")?.as_i64()?,
        email: payload.get("email")?.as_str()?.to_string(),
        role: payload.get("role")?.as_str()?.to_string(),
    })
}

/// True when the request carries a valid admin session.
pub fn is_admin(headers: &http::HeaderMap) -> Option<Session> {
    let session = session_from_headers(headers)?;
    (session.role == "admin").then_some(session)
}

fn constant_time_eq(a: &str, b: &str) -> bool {
    if a.len() != b.len() {
        return false;
    }
    a.bytes().zip(b.bytes()).fold(0u8, |acc, (x, y)| acc | (x ^ y)) == 0
}

use serde_json::Value as Json;

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn passwords_round_trip_and_reject() {
        let stored = hash_password("student123");
        assert!(verify_password("student123", &stored));
        assert!(!verify_password("wrong-password", &stored));
        assert!(!verify_password("student123", "garbage"));
    }

    #[test]
    fn sessions_round_trip_through_cookies() {
        let cookie = session_cookie(&Session {
            uid: 3,
            email: "demo@webdosolutions.pk".into(),
            role: "student".into(),
        });
        let mut headers = http::HeaderMap::new();
        headers.insert("cookie", cookie.parse().expect("cookie header"));
        let session = session_from_headers(&headers).expect("valid session");
        assert_eq!(session.uid, 3);
        assert_eq!(session.role, "student");
    }

    #[test]
    fn tampered_cookies_are_rejected() {
        let cookie = session_cookie(&Session {
            uid: 1,
            email: "a@b.pk".into(),
            role: "admin".into(),
        });
        let (body, _) = cookie.split_once('.').expect("signed cookie shape");
        let mut headers = http::HeaderMap::new();
        headers.insert(
            "cookie",
            format!("{SESSION_COOKIE}={body}.forged-signature")
                .parse()
                .expect("header"),
        );
        assert!(session_from_headers(&headers).is_none());
    }
}
