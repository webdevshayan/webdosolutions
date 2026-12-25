//! Typed model. The allowlist mirrors the exact routes the site serves, so a
//! crafted request can never reach a page the sitemap does not declare.
use crate::content::{PAGES, SITE_URL};

/// One route of the site, as served by src/routes/web.rs.
#[derive(Debug, Clone, PartialEq)]
pub struct PageRoute {
    pub path: &'static str,
}

impl PageRoute {
    /// The canonical URL, as declared in every page's <link rel=canonical>.
    pub fn canonical(&self) -> String {
        if self.path == "/" {
            format!("{SITE_URL}/")
        } else {
            format!("{SITE_URL}{}", self.path)
        }
    }

    /// True when the path is on the sitemap allowlist.
    pub fn is_declared(path: &str) -> bool {
        PAGES.iter().any(|(known, _)| *known == path)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn canonicals_match_the_production_domain() {
        assert_eq!(
            PageRoute { path: "/" }.canonical(),
            "https://webdosolutions.vercel.app/"
        );
        assert_eq!(
            PageRoute { path: "/ai-diploma" }.canonical(),
            "https://webdosolutions.vercel.app/ai-diploma"
        );
    }

    #[test]
    fn declared_pages_answer_and_others_do_not() {
        assert!(PageRoute::is_declared("/courses"));
        assert!(!PageRoute::is_declared("/admin"));
    }
}
