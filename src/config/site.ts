export interface NavItem { label: string; href: string; }
export interface FooterColumn { heading: string; links: NavItem[]; }
export interface VolumeTier { minQty: number; discountPercent: number; label: string; }

export const siteConfig = {
  slug: "nila-assay",
  cookiePrefix: process.env.COOKIE_PREFIX || "nila_assay",
  storagePrefix: "nila_assay_v1",
  name: "Nila Assay",
  wordmark: "NILA ASSAY",
  legalLabel: "Nila Assay Analytical Standards (Fictional Demo Storefront)",
  tagline: "Batch-indexed analytical reference catalogue with transparent pack-price comparison.",
  description:
    "Nila Assay is a standalone fictional analytical-standards storefront demo for India in INR, featuring batch lookup, watermarked sample PDFs and pack-price comparison.",
  port: 3004,
  baseUrl: process.env.SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://127.0.0.1:3004"),
  locale: "en-IN",
  currency: "INR" as const,
  demoBadge: "PREVIEW LEDGER · WATERMARKED SAMPLE CERTIFICATES",
  demoDisclaimer:
    "Demonstration analytical storefront only. All batch codes, purity values, PDFs, prices and orders are synthetic test fixtures. Not for human or veterinary use.",
  noticeGate: {
    // Reference site (indigopeptides.in) had no blocking modal; configurable here.
    enabled: process.env.ENABLE_AGE_GATE === "true",
    storageKey: "nila_assay_notice_v1",
    cookieName: "nila_assay_notice_v1",
    eyebrow: "RESEARCH-USE NOTICE",
    title: "Confirm laboratory research demonstration scope",
    body: "Nila Assay models fictional analytical standards strictly for local software testing.",
    confirmLabel: "Enter ledger",
    declineLabel: "Decline",
    declineHeading: "Access paused",
    declineBody: "You declined the optional research-use notice.",
    requireAge21: false,
  },
  features: {
    demoPayment: process.env.APP_MODE !== "live" && process.env.ENABLE_DEMO_PAYMENT !== "false",
    cod: process.env.APP_MODE !== "live" && process.env.ENABLE_COD !== "false",
    showWhatsApp: Boolean(process.env.WHATSAPP_URL),
    showInstagram: Boolean(process.env.INSTAGRAM_URL),
    savedItems: false,
    livePaymentConfigured: Boolean(process.env.PAYMENT_KEY_ID && process.env.PAYMENT_KEY_SECRET),
    mailProvider: "outbox" as const,
    deliveryProvider: "local_timeline" as const,
  },
  contact: {
    emailLabel: "Demo Analytical Desk (Local Outbox)",
    emailValue: "records@nila-assay.example",
    phoneLabel: "Unconfigured in local demo",
    hours: "Mon–Sat, 10:00–18:00 IST (simulated)",
    city: "Chennai, Tamil Nadu (demo address)",
    whatsappUrl: process.env.WHATSAPP_URL || undefined,
    instagramUrl: process.env.INSTAGRAM_URL || undefined,
  },
  pricing: {
    gstRatePercent: 18,
    gstInclusive: true,
    freeShippingThresholdPaise: 1200000, // ₹12,000
    standardShippingPaise: 19900, // ₹199
    codFeePaise: 7500, // ₹75
    volumeTiers: [
      { minQty: 1, discountPercent: 0, label: "1 pack (standard)" },
      { minQty: 3, discountPercent: 5, label: "3+ packs (-5%)" },
      { minQty: 5, discountPercent: 10, label: "5+ packs (-10%)" },
      { minQty: 10, discountPercent: 20, label: "10+ kit (-20%)" },
    ] satisfies VolumeTier[],
  },
  brandPaths: {
    logo: "/brand/nila-mark.svg",
    favicon: "/brand/favicon.svg",
    ogImage: "/images/nila-specimen.webp",
  },
  nav: [
    { label: "Catalogue", href: "/shop" },
    { label: "Research Areas", href: "/collections" },
    { label: "Certificates", href: "/certificates" },
    { label: "Pack Pricing", href: "/tools/pack-calculator" },
    { label: "Wholesale", href: "/wholesale" },
    { label: "Help", href: "/contact" },
  ] satisfies NavItem[],
  footerColumns: [
    {
      heading: "Directory",
      links: [
        { label: "All standards", href: "/shop" },
        { label: "Research areas", href: "/collections" },
        { label: "Certificates & batches", href: "/certificates" },
        { label: "Pack-price comparison", href: "/tools/pack-calculator" },
      ],
    },
    {
      heading: "Desk & Trade",
      links: [
        { label: "Wholesale enquiry", href: "/wholesale" },
        { label: "Track order", href: "/track-order" },
        { label: "Shipping info", href: "/shipping" },
        { label: "Returns draft", href: "/returns" },
        { label: "FAQ & help", href: "/faq" },
      ],
    },
    {
      heading: "Integrity & Drafts",
      links: [
        { label: "About Nila Assay", href: "/about" },
        { label: "Journal", href: "/journal" },
        { label: "Research-use notice", href: "/research-use" },
        { label: "Privacy draft", href: "/privacy" },
        { label: "Terms draft", href: "/terms" },
      ],
    },
  ] satisfies FooterColumn[],
};
