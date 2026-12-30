export const deliverySteps = [
  { step: "01", title: "Verify batch & tier", body: "Check the lot code, inspect the watermarked PDF and compare 1 / 3 / 5 / 10 pack pricing in INR." },
  { step: "02", title: "Record demo order", body: "Checkout verifies exact paise totals and quantity discounts inside an atomic SQLite transaction." },
  { step: "03", title: "Track status timeline", body: "Updates saved inside /admin advance the customer timeline from Placed to Delivered." },
];

export const journalArticles = [
  {
    slug: "volume-discount-boundary-verification",
    title: "Checking quantity discounts at every tier boundary",
    category: "Pricing",
    publishedAt: "2026-11-30",
    readMinutes: 4,
    excerpt: "Ensuring 1, 2, 3 (-5%), 5 (-10%) and 10 (-20%) quantities compute identically in the comparison tool, cart and server receipt.",
    body: [
      "Unit-price calculators mislead shoppers if they round differently from the checkout backend. Nila Assay imports calculateOrderTotals directly from src/lib/money.ts across PDP, comparison tool, cart and order creation.",
      "This app intentionally implements pack-cost and volume-tier comparison only—excluding personal dosing, dilution or preparation advice.",
    ],
  },
  {
    slug: "batch-lookup-disclosure-patterns",
    title: "Accessible batch lookup previews with honest missing states",
    category: "Documents",
    publishedAt: "2026-12-16",
    readMinutes: 3,
    excerpt: "How searching by product or batch ID expands an accessible preview disclosure and guides unknown queries cleanly.",
    body: [
      "When a batch code is available (e.g., NLA-2601-A), the ledger row expands inline to show sample metadata and a direct watermarked PDF download. Unknown or missing lots explain the state plainly without pretending a record exists.",
    ],
  },
];

export const faqGroups = [
  {
    id: "certs",
    label: "Certificates & Batch Lookup",
    items: [
      {
        q: "How do I preview and download a sample certificate PDF?",
        a: "Search by product name (e.g., NL-101) or batch ID (e.g., NLA-2601-A) on the homepage or /certificates. Expand the matching row and click Preview or Download Sample PDF.",
      },
      {
        q: "Why does the pricing tool compare packs instead of dosing?",
        a: "Per strict content-integrity guidelines, Nila Assay excludes personal dosing, reconstitution and treatment advice. The tool calculates INR pack costs, per-unit rates and GST share strictly for volume comparison.",
      },
    ],
  },
  {
    id: "pricing",
    label: "Volume Discounts & Wholesale",
    items: [
      {
        q: "Which quantity discount tiers are applied?",
        a: "Per line item (unless disabled for isolated tests): 1–2 units standard, 3–4 units -5%, 5–9 units -10%, and 10+ units -20%. For 20+ enquiries, submit the /wholesale form.",
      },
    ],
  },
];

export const policyDrafts = {
  about: { title: "About Nila Assay", subtitle: "Editable analytical-ledger demo brand", sections: [{ heading: "Purpose", body: "Warm-paper, indigo-ink and pale-lilac broadsheet demonstrating batch lookup disclosures, watermarked sample PDFs and boundary-verified volume pricing in INR." }] },
  shipping: { title: "Shipping Draft", subtitle: "Local demo placeholder", sections: [{ heading: "Fees", body: "₹199 standard demo shipping; free at ₹12,000+. Test COD adds ₹75 unless disabled for isolated tests." }] },
  returns: { title: "Returns Draft", subtitle: "Placeholder policy", sections: [{ heading: "Discrepancies", body: "Replace with your verified live return terms before production." }] },
  privacy: { title: "Privacy Draft", subtitle: "Local demo data", sections: [{ heading: "Scope", body: "Stored inside ./data/nila-assay.sqlite with nila_assay_session cookies." }] },
  terms: { title: "Terms Draft", subtitle: "Demo use only", sections: [{ heading: "Synthetic fixtures", body: "No real products or certificates are offered in demo mode." }] },
  researchUse: { title: "Research-Use Notice", subtitle: "Scope statement", sections: [{ heading: "Analytical demo", body: "No dosing, preparation or treatment instructions are provided anywhere on this site." }] },
};
