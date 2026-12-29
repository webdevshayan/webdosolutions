/** Static marketing copy — the single source of truth for page content.
 *  Anything staff-editable lives in the DB instead (programs, posts, case studies). */

export const SITE = {
  name: "Webdo Solutions",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://webdosolutions.vercel.app",
  phone: "+92 305 5245594",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923055245594",
  email: "info@webdosolutions.net",
  admissionsEmail: "admissions@webdosolutions.net",
  ntn: "3520141929089",
  campus: "Harbanspura Road, Lahore",
  hours: "Mon–Sat, 9 AM – 7 PM (PKT)",
  principal: "Sir Ozair Sharif",
};

export const NAV = [
  { href: "/courses", label: "Courses" },
  { href: "/ai-diploma", label: "AI Diploma" },
  { href: "/agency", label: "Agency" },
  { href: "/orientation", label: "Orientation" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
];

export const TRUST_FACTS: { label: string; value: string }[] = [
  { label: "FBR Tax Registered", value: "3520141929089" },
  { label: "Physical Lahore Lab", value: "Harbanspura Rd" },
  { label: "Guaranteed Internship", value: "3-Month Live SEO" },
  { label: "Global Portfolio", value: "100+ Projects" },
];

export const HERO_STATS: { value: string; label: string; tone?: string }[] = [
  { value: "100+", label: "US, UK & UAE Projects" },
  { value: "4.9 ★", label: "120+ Verified Reviews" },
  { value: "3-Mo", label: "Live SEO Internship", tone: "coral" },
  { value: "PKR 8k", label: "Monthly Online", tone: "green" },
];

export const TESTIMONIALS = [
  {
    name: "Usama",
    badge: "$200 Earned",
    quote:
      "Completed the 4-month AI Marketing Diploma and earned my first $200 during the live agency internship.",
    meta: "Video Review • Course + Internship",
  },
  {
    name: "Rida Fatima",
    badge: "First Client in 3 Wks",
    quote: "Started from zero in WordPress and SEO. Secured my first international freelancing client within 3 weeks of the internship.",
    meta: "Google Verified • 5.0 ★",
  },
  {
    name: "Hajra Nadeem",
    badge: "Google Verified",
    quote: "Every single module was well organized and practical. Sir Ozair guides students personally on real client projects.",
    meta: "Google Verified • 5.0 ★",
  },
];

export const PATHWAY = [
  {
    step: "01 / MONTHS 1–4",
    title: "5-Course AI Diploma",
    body: "90 practical lessons covering AI Social Media, WordPress Engineering, Technical SEO/AEO/GEO, AI Video Ads, and Client Hunting with Claude AI.",
    tag: "Digital Certificate",
  },
  {
    step: "02 / MONTHS 5–7",
    title: "Live Agency Internship",
    body: "Work on live US, UK, and UAE client websites using Screaming Frog, Search Console, Perplexity AEO, and Looker Studio ROI dashboards.",
    tag: "$200+ First Earnings",
  },
  {
    step: "03 / GRADUATION+",
    title: "Placement & Retainers",
    body: "Direct hiring at Webdo Solutions, partner agency referrals, verifiable Experience Letter, and lifetime WhatsApp & live troubleshooting access.",
    tag: "Verifiable ID Letter",
  },
];

export const SYLLABUS = [
  {
    month: 1,
    eyebrow: "MONTH 1 • 20 PRACTICAL LESSONS • STANDALONE PKR 10,000",
    title: "AI Social Media Marketing & Meta Ads",
    desc: "Build high-ROAS Meta Ads Manager campaigns, define audience funnels, and generate conversion ad copy using Claude AI smart-working prompts.",
    items: ["Live Meta Ads Manager campaign architecture", "Claude AI content & ad copy workflows", "Audience retargeting & ROAS reporting"],
  },
  {
    month: 2,
    eyebrow: "MONTH 2 • 20 PRACTICAL LESSONS • STANDALONE PKR 10,000",
    title: "WordPress Website Engineering & WooCommerce",
    desc: "Configure domains, hosting, Elementor layouts, high-converting landing pages, WooCommerce stores, and 90+ Core Web Vitals speed.",
    items: ["Domain, hosting & database architecture", "Elementor business & WooCommerce builds", "Core Web Vitals speed & security hardening"],
  },
  {
    month: 3,
    eyebrow: "MONTH 3 • 30 PRACTICAL LESSONS • INTERNSHIP GATEWAY",
    title: "SEO, AEO, GEO & Blogging Mastery",
    desc: "Master technical SEO, topical clusters, and Answer Engine Optimization (Perplexity, ChatGPT, Google AI Overviews) to unlock the 3-month internship.",
    items: ["Screaming Frog & Search Console diagnostics", "Entity SEO & JSON-LD schema markup", "Guest posting & editorial backlink outreach"],
  },
  {
    month: 4,
    eyebrow: "MONTH 4 • 20 PRACTICAL LESSONS • CAREER LAUNCH",
    title: "AI Video Ads & Global Client Hunting",
    desc: "Automate YouTube Shorts & video ads with AI, optimize Upwork/LinkedIn profiles, and close $500–$2,000/mo international retainers.",
    items: ["AI scripting & automated video ad production", "Upwork & LinkedIn proposal mastery with Claude", "Retainer pricing & client onboarding"],
  },
];

export const TRACKS = [
  {
    key: "online",
    badge: "ONLINE INTERACTIVE • 50% OFF",
    regular: "PKR 16,000/mo",
    price: "PKR 8,000",
    summary: "Live Zoom classes with Sir Ozair Sharif, 24/7 HD LMS portal replays, and a 3-month remote SEO agency internship included free.",
    cta: "Reserve Online Seat — PKR 8,000/mo",
  },
  {
    key: "physical",
    badge: "LAHORE CAMPUS • 50% OFF",
    regular: "PKR 24,000/mo",
    price: "PKR 12,000",
    summary: "Dedicated air-conditioned workstation on Harbanspura Road, face-to-face mentorship with Sir Ozair Sharif, and on-site agency internship.",
    cta: "Reserve Lahore Seat — PKR 12,000/mo",
  },
];

export const POLICIES = [
  {
    key: "privacy",
    tag: "DOCUMENT 01 / PRIVACY POLICY",
    title: "Privacy Policy",
    paras: [
      ["1. Information We Collect", "Webdo Solutions collects only the contact details you voluntarily submit when reserving a Free Live Orientation seat, enrolling in a course, or verifying a student certificate."],
      ["2. Zero Third-Party Data Selling", "Student and parent phone numbers are used strictly for class schedules, portal access, fee invoices, and internship coordination. We never sell or rent student lists."],
    ],
  },
  {
    key: "terms",
    tag: "DOCUMENT 02 / TERMS & CONDITIONS",
    title: "Terms & Conditions",
    paras: [
      ["1. Access & Intellectual Property", "Course recordings, agency templates, and AI prompt libraries are licensed for individual student learning and client work — never for unauthorized commercial resale."],
      ["2. Internship Eligibility", "The 3-Month Live SEO Agency Internship is guaranteed for 4-Month AI Diploma students who maintain at least 80% assignment completion and pass practical module reviews."],
    ],
  },
  {
    key: "refund",
    tag: "DOCUMENT 03 / REFUND POLICY",
    title: "7-Day Transparent Refund Policy",
    paras: [
      ["1. Free Orientation First", "We encourage all students and parents to attend our Free Live Orientation before paying any tuition."],
      ["2. 7-Day Satisfaction Window", "If a newly enrolled student is unsatisfied within the first 7 calendar days of their cohort start date (with fewer than 3 live sessions attended), they may request a full refund via info@webdosolutions.net, processed within 5–7 business days."],
    ],
  },
];

export const AGENCY_PACKAGES = [
  {
    tier: "Starter",
    price: "$400",
    label: "SEO FOUNDATIONS",
    features: ["Technical SEO & Core Web Vitals fixes", "Google Business Profile + Maps optimization", "4 answer-first content briefs / month", "Monthly Search Console report"],
  },
  {
    tier: "Standard",
    price: "$650",
    label: "SEO + AEO • MOST POPULAR",
    features: ["Everything in Starter", "AEO/GEO: ChatGPT, Perplexity & AI Overview citations", "8 content pieces + 2 guest posts / month", "Entity & schema engineering", "Bi-weekly strategy calls"],
  },
  {
    tier: "Premium",
    price: "$1,000",
    label: "FULL GROWTH ENGINE",
    features: ["Everything in Standard", "WordPress/WooCommerce engineering hours", "Digital PR & authority link building", "AI citation tracking dashboard", "Monthly roadmap with your team"],
  },
];

export const AGENCY_CASES_FALLBACK = [
  { client: "Lopez Law Group", industry: "legal", tile: "+362% clicks", country: "US" },
  { client: "Dallas Parrots", industry: "ecommerce", tile: "219K → 4.73M impressions", country: "US" },
  { client: "XO Cabs", industry: "transport", tile: "#1 on Google Maps, Letchworth UK", country: "UK" },
  { client: "DFW Property Remodelers", industry: "home-services", tile: "+8,047% impressions", country: "US" },
];
