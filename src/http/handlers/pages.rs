use http::HeaderMap;
use laravel::prelude::*;
use laravel::view::View;

/// The Stitch redesign ships two complementary homepages: a 1280px desktop
/// flagship and a 390px mobile flagship. The server paints the right one
/// before any JavaScript runs, by reading the visitor's user agent - phones
/// (and most mobile browsers) get the mobile design, everything else the
/// desktop one. No client redirect, no layout flash.
pub fn is_phone(headers: &HeaderMap) -> bool {
    let ua = headers
        .get("user-agent")
        .and_then(|value| value.to_str().ok())
        .unwrap_or("")
        .to_ascii_lowercase();
    ua.contains("mobile") && !ua.contains("ipad") && !ua.contains("tablet")
}

/// Marketing pages: static views, so a small macro keeps the handlers uniform.
macro_rules! page {
    ($name:ident, $template:literal) => {
        pub async fn $name() -> laravel::Result<View> {
            Ok(view($template, data! {}))
        }
    };
}

/// The homepage picks its design from the visitor's device.
pub async fn home(headers: HeaderMap) -> laravel::Result<View> {
    if is_phone(&headers) {
        Ok(view("site::pages.home_mobile", data! {}))
    } else {
        Ok(view("site::pages.home", data! {}))
    }
}

page!(courses, "site::pages.courses");
page!(diploma, "site::pages.diploma");
page!(about, "site::pages.about");
page!(orientation, "site::pages.orientation");

#[cfg(test)]
mod tests {
    use super::*;

    fn ua(value: &str) -> HeaderMap {
        let mut headers = HeaderMap::new();
        headers.insert("user-agent", value.parse().expect("static header"));
        headers
    }

    #[test]
    fn phones_get_the_mobile_flagship() {
        assert!(is_phone(&ua(
            "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36"
        )));
        assert!(is_phone(&ua(
            "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1"
        )));
    }

    #[test]
    fn desktops_and_tablets_get_the_desktop_flagship() {
        assert!(!is_phone(&ua(
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"
        )));
        assert!(!is_phone(&ua(
            "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1"
        )));
    }

    #[test]
    fn bots_that_index_the_desktop_view_get_it() {
        assert!(!is_phone(&ua("Googlebot/2.1 (+http://www.google.com/bot.html)")));
    }
}
