//! Site content, in the Oxleaf convention.
//!
//! Oxleaf (https://laravel-news.com/oxleaf-laravel-rust-cms) defines content
//! types in Rust code and derives everything else - forms, admin screens,
//! rendering - from those definitions. This site follows the same model: the
//! programs, the trust facts, and the navigation below are the single source
//! of truth. The marketing views, the JSON-LD blocks, the sitemap, and
//! llms.txt all describe exactly what is declared here, and a future Oxleaf
//! admin can be attached over these same types once a persistent
//! PostgreSQL/SQLite host is wired up (the serverless runtime has none).

/// One certified course or track, exactly as advertised on the live
/// webdosolutions.net (fees, lessons, enrollment and ratings scraped from the
/// production SPA bundle, 2026-12-25).
#[derive(Debug, Clone, PartialEq)]
pub struct Program {
    pub slug: &'static str,
    pub title: &'static str,
    /// `online` (PKR 8,000/mo) or `physical` (PKR 12,000/mo) eligible.
    pub format: &'static str,
    /// Standalone course fee in PKR, as advertised (discounted price).
    pub fee_pkr: u32,
    /// Pre-discount fee shown struck through on the live site.
    pub regular_price_pkr: u32,
    /// Practical lessons inside the course.
    pub lessons: u32,
    /// Which diploma month the course anchors (0 = not part of the map).
    pub diploma_month: u32,
    /// Students enrolled and the public rating (x10), from the live cards.
    pub students: u32,
    pub rating_x10: u32,
    /// True when the standalone fee is already covered by the 4-month
    /// diploma bundle (the "Included in the AI Diploma" badge).
    pub included_in_diploma: bool,
}

/// The 4-month flagship diploma bundles every standalone program below.
pub const DIPLOMA_MONTHLY_FEE_ONLINE_PKR: u32 = 8_000;
pub const DIPLOMA_MONTHLY_FEE_PHYSICAL_PKR: u32 = 12_000;
pub const DIPLOMA_MONTHS: u32 = 4;
pub const INTERNSHIP_MONTHS: u32 = 3;

pub const PROGRAMS: [Program; 5] = [
    Program {
        slug: "ai-social-media-marketing",
        title: "AI Social Media Marketing",
        format: "online",
        fee_pkr: 10_000,
        regular_price_pkr: 15_000,
        lessons: 20,
        diploma_month: 1,
        students: 353,
        rating_x10: 50,
        included_in_diploma: true,
    },
    Program {
        slug: "wordpress-website-development",
        title: "WordPress Website Development",
        format: "online",
        fee_pkr: 10_000,
        regular_price_pkr: 15_000,
        lessons: 20,
        diploma_month: 2,
        students: 421,
        rating_x10: 49,
        included_in_diploma: true,
    },
    Program {
        slug: "seo-aeo-geo-blogging-guest-posting",
        title: "SEO, AEO, GEO & Blogging + Guest Posting",
        format: "online",
        fee_pkr: 18_000,
        regular_price_pkr: 25_000,
        lessons: 30,
        diploma_month: 3,
        students: 650,
        rating_x10: 50,
        included_in_diploma: true,
    },
    Program {
        slug: "ai-video-ads-youtube-automation",
        title: "AI Video Ads, YouTube & Content Automation",
        format: "online",
        fee_pkr: 8_000,
        regular_price_pkr: 15_000,
        lessons: 10,
        diploma_month: 4,
        students: 290,
        rating_x10: 49,
        included_in_diploma: true,
    },
    Program {
        slug: "freelancing-client-hunting-ai",
        title: "Freelancing & Client Hunting with AI",
        format: "online",
        fee_pkr: 8_000,
        regular_price_pkr: 15_000,
        lessons: 10,
        diploma_month: 4,
        students: 510,
        rating_x10: 50,
        included_in_diploma: true,
    },
];

/// The hero-section video grabbed from the live site: Sir Ozair Sharif's
/// 10-second talking-head loop (1080x1080 VP9/Opus WebM), served from
/// /videos/hero.webm and embedded in both homepage variants.
pub const HERO_VIDEO_PATH: &str = "/videos/hero.webm";

/// Institutional trust facts, as verified on /about (FBR registration, the
/// Lahore campus, and the public review record).
#[derive(Debug, Clone, PartialEq)]
pub struct CampusFact {
    pub label: &'static str,
    pub value: &'static str,
}

pub const CAMPUS_FACTS: [CampusFact; 6] = [
    CampusFact {
        label: "FBR NTN",
        value: "3520141929089",
    },
    CampusFact {
        label: "Campus",
        value: "Harbanspura Road, Lahore",
    },
    CampusFact {
        label: "Rating",
        value: "4.9★ across 120+ Google & video reviews",
    },
    CampusFact {
        label: "Agency work",
        value: "100+ projects for US / UK / CA / UAE clients",
    },
    CampusFact {
        label: "Hours",
        value: "Mon–Sat, 9 AM – 7 PM (PKT)",
    },
    CampusFact {
        label: "Principal",
        value: "Sir Ozair Sharif",
    },
];

pub const SITE_NAME: &str = "Webdo Solutions";
pub const SITE_URL: &str = "https://webdosolutions.vercel.app";
pub const PHONE: &str = "+92 305 5245594";
pub const EMAIL: &str = "info@webdosolutions.net";
pub const ADMISSIONS_EMAIL: &str = "admissions@webdosolutions.net";
pub const WHATSAPP_NUMBER: &str = "923055245594";

/// The site's routes, as served by src/routes/web.rs. The sitemap and llms.txt
/// are generated from this list, so a new page appears everywhere it should.
pub const PAGES: [(&str, &str); 5] = [
    ("/", "AI Digital Marketing Institute & Agency in Lahore"),
    ("/courses", "All Certified Courses & the B2B Marketing Track"),
    (
        "/ai-diploma",
        "4-Month AI Digital Marketing Diploma + 3-Month SEO Internship",
    ),
    ("/about", "About, Lahore Campus & FBR Verification"),
    ("/orientation", "Free Live Orientation Class — Reserve Your Seat"),
];

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn every_program_is_bundled_by_the_diploma() {
        for program in PROGRAMS {
            assert!(program.included_in_diploma, "{} is not bundled", program.title);
        }
    }

    #[test]
    fn fees_match_the_live_site() {
        let by_slug = |slug: &str| {
            PROGRAMS
                .iter()
                .find(|p| p.slug == slug)
                .expect("declared program")
        };
        assert_eq!(by_slug("ai-social-media-marketing").fee_pkr, 10_000);
        assert_eq!(by_slug("wordpress-website-development").fee_pkr, 10_000);
        assert_eq!(
            by_slug("seo-aeo-geo-blogging-guest-posting").fee_pkr,
            18_000
        );
        assert_eq!(
            by_slug("ai-video-ads-youtube-automation").fee_pkr,
            8_000
        );
        assert_eq!(by_slug("freelancing-client-hunting-ai").fee_pkr, 8_000);
    }

    #[test]
    fn pages_carry_their_routes() {
        for (path, _) in PAGES {
            assert!(path.starts_with('/'));
        }
    }

    #[test]
    fn trust_facts_pin_the_ntn() {
        assert!(CAMPUS_FACTS.iter().any(|f| f.value == "3520141929089"));
    }
}
