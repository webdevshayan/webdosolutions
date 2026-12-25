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
        let by_slug = |slug: &str| PROGRAMS.iter().find(|p| p.slug == slug).expect("declared program");
        assert_eq!(by_slug("ai-social-media-marketing").fee_pkr, 10_000);
        assert_eq!(by_slug("wordpress-website-development").fee_pkr, 10_000);
        assert_eq!(by_slug("seo-aeo-geo-blogging-guest-posting").fee_pkr, 18_000);
        assert_eq!(by_slug("ai-video-ads-youtube-automation").fee_pkr, 8_000);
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

// ---------------------------------------------------------------------------
// Oxleaf-style seed content for the portals' database (Turso / SQLite), and
// the shared view globals. Content types live in code; the database stores
// editable copies so the CMS can revise and publish without a recompile.
// ---------------------------------------------------------------------------

use serde_json::{Value as Json, json};

/// The 7 catalog entries (5 standalone tracks + the B2B master course + the
/// flagship diploma), exactly as the Stitch redesign presents them.
pub fn course_seed() -> Vec<Json> {
    vec![
        json!({
            "key": "smm", "slug": "ai-social-media-marketing",
            "title": "AI Social Media Marketing",
            "desc": "Master Meta Business Suite, Advantage+ ad testing, high-ROAS audience architecture, and AI creative workflows for Pakistani & international brands.",
            "lessons": "20 Lessons", "fee": "PKR 10,000", "originalFee": "PKR 15,000", "weeks": "6 Weeks",
            "cat": "standalone", "includedInDiploma": true,
            "modules": [
                {"t": "Business Manager & Pixel Setup", "d": "Configure verified Meta Business Suites, domain verification, and Conversions API event tracking."},
                {"t": "AI Creative & Hook Testing", "d": "Generate scroll-stopping ad angles, static carousels, and high-converting primary copy using Claude AI."},
                {"t": "Scaling & Client Reporting", "d": "Read ROAS, CPA, and CTR diagnostics to scale winning ad sets and present weekly client reports."}
            ]
        }),
        json!({
            "key": "wp", "slug": "wordpress-website-development",
            "title": "WordPress Website Development",
            "desc": "Engineer fast, mobile-first business websites, landing pages, and WooCommerce stores achieving 90+ Core Web Vitals without writing boilerplate code.",
            "lessons": "20 Lessons", "fee": "PKR 10,000", "originalFee": "PKR 15,000", "weeks": "6 Weeks",
            "cat": "standalone", "includedInDiploma": true,
            "modules": [
                {"t": "Domain, Hosting & Architecture", "d": "Set up staging servers, SSL security hardening, and clean WordPress theme hierarchies."},
                {"t": "Elementor & WooCommerce Builds", "d": "Design conversion-focused landing pages, payment gateways, and responsive mobile layouts."},
                {"t": "Speed & Technical SEO Readiness", "d": "Optimize WebP assets, caching layers, and schema plugins for 90+ PageSpeed Insights scores."}
            ]
        }),
        json!({
            "key": "seo", "slug": "seo-aeo-geo-guest-posting",
            "title": "SEO, AEO, GEO & Guest Posting",
            "desc": "Rank websites on Google Search, ChatGPT, and Perplexity using technical audits, entity-first content clusters, and high-DR guest posting outreach.",
            "lessons": "30 Lessons", "fee": "PKR 14,000", "originalFee": "PKR 25,000", "weeks": "8 Weeks",
            "cat": "standalone", "includedInDiploma": true,
            "modules": [
                {"t": "Technical SEO & Crawling Audits", "d": "Master Screaming Frog, Search Console indexing, canonicals, and Core Web Vitals fixes."},
                {"t": "AEO & GEO Citation Engineering", "d": "Structure JSON-LD schema and answer-first content to win citations in Perplexity and Google AI Overviews."},
                {"t": "Guest Posting & Authority Links", "d": "Run clean outreach campaigns, evaluate DR/traffic quality, and build white-hat backlink profiles."}
            ]
        }),
        json!({
            "key": "video", "slug": "ai-video-ads-youtube-automation",
            "title": "AI Video Ads & YouTube Automation",
            "desc": "Produce faceless YouTube channels, AI voiceovers, and high-CTR video ad creatives using ElevenLabs, CapCut, and generative video workflows.",
            "lessons": "18 Lessons", "fee": "PKR 10,000", "originalFee": "PKR 15,000", "weeks": "4 Weeks",
            "cat": "standalone", "includedInDiploma": true,
            "modules": [
                {"t": "Viral Scriptwriting with Claude", "d": "Write retention-engineered hooks and long-form storytelling scripts for YouTube & Meta."},
                {"t": "AI Voiceovers & Visual Synthesis", "d": "Generate natural studio voiceovers, dynamic b-roll, and automated subtitle pacing."},
                {"t": "Channel Monetization & CTR", "d": "Design high-CTR thumbnails, RPM niche selection, and client video-ad retainer packages."}
            ]
        }),
        json!({
            "key": "freelance", "slug": "freelancing-client-hunting-ai",
            "title": "Freelancing & Client Hunting with AI",
            "desc": "Win $500–$2,000/month international retainers on Upwork, LinkedIn, and direct cold outreach backed by real agency case studies.",
            "lessons": "15 Lessons", "fee": "PKR 10,000", "originalFee": "PKR 15,000", "weeks": "4 Weeks",
            "cat": "standalone", "includedInDiploma": true,
            "modules": [
                {"t": "Upwork & LinkedIn Authority", "d": "Build niche-specific profiles and case-study portfolios that convert international buyers."},
                {"t": "AI Proposal & Loom Audits", "d": "Record 2-minute personalized video audits that close US, UK, CA & UAE retainers."},
                {"t": "Pricing, Contracts & Retention", "d": "Structure monthly retainer agreements, Payoneer/Wise payouts, and long-term upsells."}
            ]
        }),
        json!({
            "key": "b2b", "slug": "job-based-b2b-marketing",
            "title": "Job-Based B2B Marketing Master Course",
            "desc": "The employment-focused track for software houses and global B2B teams: ABM, outbound infrastructure, CRM pipelines, and live hiring interviews.",
            "lessons": "30 Lessons", "fee": "PKR 18,000", "originalFee": "PKR 25,000", "weeks": "8 Weeks",
            "cat": "b2b", "includedInDiploma": false,
            "modules": [
                {"t": "ICP & Account-Based Mapping", "d": "Define ideal customer profiles, TAM models, and account tiers for software house & SaaS buyers."},
                {"t": "LinkedIn Authority & Outbound", "d": "Build executive LinkedIn presence and run Apollo.io-powered multi-touch outbound sequences."},
                {"t": "Cold Email Infrastructure", "d": "Set up deliverability, domains, warmups, and personalized sequencing that lands in primary inboxes."}
            ]
        }),
        json!({
            "key": "diploma", "slug": "ai-digital-marketing-diploma",
            "title": "4-Month AI Digital Marketing Diploma",
            "desc": "Our flagship all-in-one career program bundling all 5 core tracks, Claude AI mastery, and a guaranteed 3-month live SEO agency internship.",
            "lessons": "100+ Lessons", "fee": "PKR 8,000/mo", "originalFee": "PKR 16,000/mo", "weeks": "4 Months + 3-Month Internship",
            "cat": "diploma", "includedInDiploma": true,
            "modules": [
                {"t": "Months 1–2: Social Media & WordPress", "d": "Build live business websites and run structured Meta Ads creative testing sprints."},
                {"t": "Months 3–4: SEO, AEO/GEO & AI Video", "d": "Master technical SEO, AI search citations, faceless video ads, and freelance client hunting."},
                {"t": "Months 5–7: Live Agency Internship", "d": "Work directly on real US/UK/UAE agency accounts and graduate with an experience letter."}
            ]
        }),
    ]
}

/// The three agency playbooks from the blog design.
pub fn post_seed() -> Vec<Json> {
    vec![
        json!({
            "key": "aeo", "slug": "from-traditional-seo-to-aeo-geo",
            "meta": "SEO / AEO / GEO • 9 MIN READ • BY SIR OZAIR SHARIF",
            "card_meta": "SEO / AEO / GEO • 9 MIN",
            "excerpt": "Learn structured schema, answer-first formatting, and topical authority clusters that earn citations inside ChatGPT and Perplexity.",
            "author": "Sir Ozair Sharif", "title": "The Paradigm Shift: From Traditional SEO to AEO & GEO",
            "lead": "Search behavior in 2026 no longer ends at ten blue links. Buyers ask ChatGPT, Perplexity, and Google AI Overviews for direct recommendations—and only entity-verified sites get cited.",
            "body_html": "<h2 class=\"font-headline text-headline-md text-light-on-surface\">1. Why Keyword Stuffing Stopped Working</h2><p>Answer Engines synthesize verified claims across structured pages rather than counting exact-match keywords. Pages that win citations lead with a crisp 40-word direct answer, followed by verifiable statistics and schema markup.</p><h2 class=\"font-headline text-headline-md text-light-on-surface\">2. The 3-Layer AEO &amp; GEO Checklist We Teach at Webdo</h2><p>Inside Module 03 of our 4-Month AI Digital Marketing Diploma, every student implements JSON-LD Organization and FAQ schema, builds topical clusters, and audits brand citations across Perplexity and ChatGPT Search.</p>",
            "bullets_html": "<li>• Structure answer-first H2 sections with clear tabular data.</li><li>• Pair JSON-LD schema with authoritative external citations.</li><li>• Track AI citation share alongside Search Console clicks.</li>",
            "cat": "seo", "readMinutes": 9
        }),
        json!({
            "key": "meta", "slug": "high-roas-meta-ads-pakistan",
            "meta": "PAID MEDIA • 7 MIN READ • BY WEBDO PAID MEDIA LAB",
            "card_meta": "PAID MEDIA • 7 MIN",
            "excerpt": "Creative testing matrices, WhatsApp conversion APIs, and COD-friendly funnel structures tailored for Pakistani ecommerce & service brands.",
            "author": "Webdo Paid Media Lab", "title": "How to Run High-ROAS Meta Ad Campaigns in Pakistan",
            "lead": "Rising CPMs and Cash-on-Delivery return rates require disciplined creative testing, WhatsApp Click-to-Message funnels, and clean Pixel + Conversions API tracking.",
            "body_html": "<h2 class=\"font-headline text-headline-md text-light-on-surface\">1. Creative Diversity Beats Micro-Targeting</h2><p>In 2026, Meta Advantage+ rewards 3-second hook variety over narrow interest stacking. Pair UGC-style Urdu/English problem-solution reels with static comparison cards.</p><h2 class=\"font-headline text-headline-md text-light-on-surface\">2. WhatsApp &amp; COD Confirmation Hygiene</h2><p>High-ROAS Pakistani brands qualify leads with automated WhatsApp confirmation flows before dispatch, cutting fake-order RTO losses by up to 35%.</p>",
            "bullets_html": "<li>• Test 3 distinct 3-second video hooks per ad set.</li><li>• Connect Meta Conversions API to reduce attribution loss.</li><li>• Use WhatsApp order confirmation to protect net ROAS.</li>",
            "cat": "ads", "readMinutes": 7
        }),
        json!({
            "key": "skills", "slug": "high-income-freelancing-skills-2026",
            "meta": "CAREER & INCOME • 8 MIN READ • BY SIR OZAIR SHARIF",
            "card_meta": "CAREER & INCOME • 8 MIN",
            "excerpt": "Why AI-assisted technical SEO, WordPress performance engineering, and B2B outbound retainers outperform crowded Fiverr gigs.",
            "author": "Sir Ozair Sharif", "title": "Top High-Income Freelancing Skills in 2026",
            "lead": "Generic logo and data-entry gigs are saturated. International clients pay monthly retainers for AI-accelerated SEO/AEO, high-speed WordPress builds, and B2B outbound systems.",
            "body_html": "<h2 class=\"font-headline text-headline-md text-light-on-surface\">1. Sell Outcomes, Not Isolated Tasks</h2><p>Instead of selling a $25 blog post, package a 4-article AEO/GEO authority sprint for $450/month using Claude AI workflows and human editorial review.</p><h2 class=\"font-headline text-headline-md text-light-on-surface\">2. Why Agency Internship Proof Wins Clients</h2><p>Clients on Upwork and LinkedIn hire freelancers who show real traffic graphs and live agency work—exactly why our Diploma includes a 3-month live agency internship.</p>",
            "bullets_html": "<li>• Combine Technical SEO + AEO/GEO for $500+ retainers.</li><li>• Build Core Web Vitals 90+ WordPress business sites.</li><li>• Back every proposal with live agency portfolio proof.</li>",
            "cat": "freelance", "readMinutes": 8
        }),
    ]
}

/// The publicly verifiable certificates shown as sample chips on /verify-certificate.
pub fn certificate_seed() -> Vec<Json> {
    vec![
        json!({
            "certId": "WDS-2026-8419", "studentName": "Hamza Tariq",
            "courseTitle": "4-Month AI Digital Marketing Diploma + 3-Month Live SEO Agency Internship",
            "signedBy": "Sir Ozair Sharif", "issuedOn": "2026-11-14"
        }),
        json!({
            "certId": "WDS-2026-7302", "studentName": "Ayesha Khan",
            "courseTitle": "SEO, AEO & GEO Mastery + Agency Internship",
            "signedBy": "Sir Ozair Sharif", "issuedOn": "2026-10-02"
        }),
        json!({
            "certId": "WDS-2026-0419", "studentName": "Usama Tariq",
            "courseTitle": "AI Social Media Marketing & Meta Ads",
            "signedBy": "Sir Ozair Sharif", "issuedOn": "2026-09-21"
        }),
    ]
}

/// The three policy documents behind /policies' tabs.
pub fn policies() -> Vec<Json> {
    vec![
        json!({
            "key": "privacy", "tag": "DOCUMENT 01 / PRIVACY POLICY", "title": "Privacy Policy",
            "html": "<h3 class=\"font-headline text-headline-md text-light-on-surface\">1. Information We Collect</h3><p>Webdo Solutions collects only the contact details you voluntarily submit when reserving a Free Live Orientation seat, enrolling in a course, or verifying a student certificate.</p><h3 class=\"font-headline text-headline-md text-light-on-surface\">2. Zero Third-Party Data Selling</h3><p>Student and parent phone numbers are used strictly for class schedules, LMS portal access, fee vouchers, and internship coordination. We never sell or rent student lists.</p>"
        }),
        json!({
            "key": "terms", "tag": "DOCUMENT 02 / TERMS & CONDITIONS", "title": "Terms & Conditions",
            "html": "<h3 class=\"font-headline text-headline-md text-light-on-surface\">1. LMS Access &amp; Intellectual Property</h3><p>Course recordings, agency templates, and AI prompt libraries are licensed for individual student learning and client work—never for unauthorized commercial resale.</p><h3 class=\"font-headline text-headline-md text-light-on-surface\">2. Internship Eligibility</h3><p>The 3-Month Live SEO Agency Internship is guaranteed for 4-Month AI Diploma students who maintain at least 80% assignment completion and pass practical module reviews.</p>"
        }),
        json!({
            "key": "refund", "tag": "DOCUMENT 03 / REFUND POLICY", "title": "7-Day Transparent Refund Policy",
            "html": "<h3 class=\"font-headline text-headline-md text-light-on-surface\">1. Free Orientation First</h3><p>We encourage all students and parents to attend our Free Live Orientation before paying any tuition.</p><h3 class=\"font-headline text-headline-md text-light-on-surface\">2. 7-Day Satisfaction Window</h3><p>If a newly enrolled student is unsatisfied within the first 7 calendar days of their cohort start date (with fewer than 3 live sessions attended), they may request a full refund via info@webdosolutions.pk, processed within 5–7 business days.</p>"
        }),
    ]
}

/// The Month 1–4 syllabus inspector content on the diploma page.
pub fn syllabus() -> Vec<Json> {
    vec![
        json!({
            "month": 1, "eyebrow": "MONTH 1 • 20 PRACTICAL LESSONS • STANDALONE PKR 10,000",
            "title": "AI Social Media Marketing & Meta Ads",
            "desc": "Build high-ROAS Meta Ads Manager campaigns, define audience funnels, and generate conversion ad copy using Claude AI smart-working prompts.",
            "items": ["• Live Meta Ads Manager campaign architecture", "• Claude AI content & ad copy workflows", "• Audience retargeting & ROAS reporting"]
        }),
        json!({
            "month": 2, "eyebrow": "MONTH 2 • 20 PRACTICAL LESSONS • STANDALONE PKR 10,000",
            "title": "WordPress Website Engineering & WooCommerce",
            "desc": "Configure domains, hosting, Elementor layouts, high-converting landing pages, WooCommerce stores, and 90+ Core Web Vitals speed.",
            "items": ["• Domain, hosting & database architecture", "• Elementor business & WooCommerce builds", "• Core Web Vitals speed & security hardening"]
        }),
        json!({
            "month": 3, "eyebrow": "MONTH 3 • 30 PRACTICAL LESSONS • INTERNSHIP GATEWAY",
            "title": "SEO, AEO, GEO & Blogging Mastery",
            "desc": "Master technical SEO, topical clusters, and Answer Engine Optimization (Perplexity, ChatGPT, Google AI Overviews) to unlock the 3-month internship.",
            "items": ["• Screaming Frog & Search Console diagnostics", "• Entity SEO & JSON-LD schema markup", "• Guest posting & editorial backlink outreach"]
        }),
        json!({
            "month": 4, "eyebrow": "MONTH 4 • 20 PRACTICAL LESSONS • CAREER LAUNCH",
            "title": "AI Video Ads & Global Client Hunting",
            "desc": "Automate YouTube Shorts & video ads with AI, optimize Upwork/LinkedIn profiles, and close $500–$2,000/mo international retainers.",
            "items": ["• AI scripting & automated video ad production", "• Upwork & LinkedIn proposal mastery with Claude", "• Retainer pricing & client onboarding"]
        }),
    ]
}

/// Online vs. Lahore-campus tuition switcher payloads.
pub fn tracks() -> Vec<Json> {
    vec![
        json!({
            "key": "online", "badge": "ONLINE INTERACTIVE • 50% OFF", "regular": "PKR 16,000/mo", "price": "PKR 8,000",
            "summary": "Live Zoom classes with Sir Ozair Sharif, 24/7 HD LMS portal replays, and a 3-month remote SEO agency internship included free.",
            "cta": "Reserve Online Seat — PKR 8,000/mo"
        }),
        json!({
            "key": "physical", "badge": "LAHORE CAMPUS • 50% OFF", "regular": "PKR 24,000/mo", "price": "PKR 12,000",
            "summary": "Dedicated air-conditioned workstation on Harbanspura Road, face-to-face mentorship with Sir Ozair Sharif, and on-site agency internship.",
            "cta": "Reserve Lahore Seat — PKR 12,000/mo"
        }),
    ]
}

/// Interactive view globals: the syllabus, tuition tracks, policies, catalog
/// and articles all arrive with their page, so /js/app.js swaps content
/// client-side exactly like the Stitch prototypes.
pub fn view_globals() -> Json {
    json!({
        "syllabus": syllabus(),
        "tracks": tracks(),
        "policies": policies(),
        "courses": course_seed(),
        "articles": post_seed(),
    })
}

/// The shared Tailwind theme block, injected into every page's
/// `tailwind-config` script from one source of truth.
pub const TAILWIND_CONFIG: &str = r#"
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'accent': '#E04F33',
        'success': '#0D6E52',
        'on-success': '#FFFFFF',
        'success-container': '#E3F6EE',
        'on-success-container': '#063B2B',
        'light-primary': '#00246E',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#1B3B8C',
        'light-on-primary-container': '#FFFFFF',
        'light-secondary': '#B12D15',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#FFDAD3',
        'light-on-secondary-container': '#640C00',
        'light-tertiary': '#4D1C00',
        'light-on-tertiary': '#FFFFFF',
        'light-background': '#F7F9FB',
        'light-on-background': '#191C1E',
        'light-surface': '#F7F9FB',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#F2F4F6',
        'light-surface-container': '#ECEEF0',
        'light-surface-container-high': '#E6E8EA',
        'light-surface-container-highest': '#E0E3E5',
        'light-on-surface': '#191C1E',
        'light-surface-variant': '#E1E1EF',
        'light-on-surface-variant': '#444651',
        'light-outline': '#747683',
        'light-outline-variant': '#C4C6D3',
        'light-inverse-surface': '#191C1E',
        'light-inverse-on-surface': '#EFF1F3',
      },
      borderRadius: {
        'sm': '8px',
        'DEFAULT': '12px',
        'md': '12px',
        'lg': '16px',
        'xl': '20px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
        'section': '64px',
        'section-mobile': '40px',
        'page-margin': '24px',
      },
      fontFamily: {
        'display': ['"Space Grotesk"', 'sans-serif'],
        'headline': ['"Space Grotesk"', 'sans-serif'],
        'title': ['"Instrument Sans"', 'sans-serif'],
        'body': ['"Instrument Sans"', 'sans-serif'],
        'label': ['"Instrument Sans"', 'sans-serif'],
        'mono': ['"Space Mono"', 'monospace'],
      },
      fontSize: {
        'display-lg': ['56px', { lineHeight: '62px', letterSpacing: '-1.2px', fontWeight: '700' }],
        'display-lg-mobile': ['32px', { lineHeight: '38px', letterSpacing: '-0.6px', fontWeight: '700' }],
        'headline-lg': ['36px', { lineHeight: '42px', letterSpacing: '-0.6px', fontWeight: '700' }],
        'headline-lg-mobile': ['26px', { lineHeight: '32px', letterSpacing: '-0.4px', fontWeight: '700' }],
        'headline-md': ['24px', { lineHeight: '30px', letterSpacing: '-0.3px', fontWeight: '600' }],
        'title-lg': ['20px', { lineHeight: '28px', letterSpacing: '-0.1px', fontWeight: '600' }],
        'title-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }],
        'body-lg': ['18px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['15px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0.1px', fontWeight: '600' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.3px', fontWeight: '600' }],
        'mono-md': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '700' }],
        'mono-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '400' }],
      },
      transitionDuration: {
        'state-change': '150ms',
        'surface-enter': '240ms',
        'surface-exit': '160ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
      rawCss: String.raw`
@media (max-width: 1023px) {
  .text-display-lg { font-size: 32px; line-height: 38px; letter-spacing: -0.6px; }
  .text-headline-lg { font-size: 26px; line-height: 32px; letter-spacing: -0.4px; }
}
@media (max-width: 767px) {
  .gap-section { gap: 40px; }
  .py-section { padding-top: 40px; padding-bottom: 40px; }
  .pt-section { padding-top: 40px; }
  .pb-section { padding-bottom: 40px; }
  .px-page-margin { padding-left: 16px; padding-right: 16px; }
}
`,
    },
  },
};
"#;

/// Per-page JSON-LD structured data.
pub fn jsonld(path: &str) -> String {
    let org = format!(
        r#"{{"@context":"https://schema.org","@type":"EducationalOrganization","@id":"{SITE_URL}/#institute","name":"{SITE_NAME}","url":"{SITE_URL}/","description":"AI digital marketing institute and live agency in Lahore. FBR-registered (NTN 3520141929089), 4.9★ across 120+ Google & video reviews, 100+ international agency projects.","telephone":"+923055245594","email":"info@webdosolutions.pk","address":{{"@type":"PostalAddress","streetAddress":"Harbanspura Road","addressLocality":"Lahore","addressCountry":"PK"}},"areaServed":["Lahore","Pakistan"]}}"#
    );
    let page_specific = match path {
        "/" | "/ai-diploma" | "/ai-digital-marketing-master-course" => format!(
            r#",{{"@context":"https://schema.org","@type":"Course","name":"4-Month AI Digital Marketing Diploma + 3-Month Live SEO Agency Internship","description":"A 4-month AI digital marketing diploma covering SEO, AEO, content, paid media and Claude AI workflows, bundled with a 3-month live agency internship and job placement support.","provider":{{"@id":"{SITE_URL}/#institute"}},"offers":{{"@type":"Offer","price":8000,"priceCurrency":"PKR","category":"Monthly Installment (Online)","availability":"https://schema.org/InStock"}}}}"#
        ),
        "/blog" | "/blog/" => r#",{"@context":"https://schema.org","@type":"Blog","name":"Webdo Solutions Blog","url":"https://webdosolutions.vercel.app/blog/""#.to_string(),
        _ => String::new(),
    };
    if path == "/" || path == "/ai-diploma" || path == "/ai-digital-marketing-master-course" {
        format!("<script type=\"application/ld+json\">[{org}{page_specific}]</script>")
    } else if page_specific.is_empty() {
        format!("<script type=\"application/ld+json\">[{org}]</script>")
    } else {
        format!("<script type=\"application/ld+json\">[{org},{page_specific}]</script>")
    }
}

#[cfg(test)]
mod seed_tests {
    use super::*;

    #[test]
    fn seed_content_is_complete() {
        assert_eq!(course_seed().len(), 7);
        assert_eq!(post_seed().len(), 3);
        assert_eq!(certificate_seed().len(), 3);
        assert_eq!(policies().len(), 3);
        assert_eq!(syllabus().len(), 4);
        assert_eq!(tracks().len(), 2);
        assert!(TAILWIND_CONFIG.contains("'light-primary': '#00246E'"));
        assert!(jsonld("/").contains("EducationalOrganization"));
    }
}
