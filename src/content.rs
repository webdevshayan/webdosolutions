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

/// One certified course or track, as shown on /courses and inside the
/// flagship diploma bundle.
#[derive(Debug, Clone, PartialEq)]
pub struct Program {
    pub slug: &'static str,
    pub title: &'static str,
    /// `online` (PKR 8,000/mo) or `physical` (PKR 12,000/mo) eligible.
    pub format: &'static str,
    /// Monthly installment fee in PKR, as advertised.
    pub monthly_fee_pkr: u32,
    pub duration_months: u32,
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
        slug: "ai-digital-marketing-diploma",
        title: "4-Month AI Digital Marketing Diploma",
        format: "online + physical",
        monthly_fee_pkr: DIPLOMA_MONTHLY_FEE_ONLINE_PKR,
        duration_months: DIPLOMA_MONTHS,
        included_in_diploma: true,
    },
    Program {
        slug: "seo-agency-internship",
        title: "3-Month Live SEO Agency Internship",
        format: "online + physical",
        monthly_fee_pkr: 0,
        duration_months: INTERNSHIP_MONTHS,
        included_in_diploma: true,
    },
    Program {
        slug: "seo-course",
        title: "SEO & AEO Mastery",
        format: "online",
        monthly_fee_pkr: 9_000,
        duration_months: 2,
        included_in_diploma: true,
    },
    Program {
        slug: "b2b-marketing-track",
        title: "Job-Based B2B Marketing Track",
        format: "online",
        monthly_fee_pkr: 10_000,
        duration_months: 2,
        included_in_diploma: true,
    },
    Program {
        slug: "content-copywriting",
        title: "Content & Copywriting for Clients",
        format: "online",
        monthly_fee_pkr: 8_000,
        duration_months: 1,
        included_in_diploma: true,
    },
];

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
pub const EMAIL: &str = "info@webdosolutions.pk";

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
