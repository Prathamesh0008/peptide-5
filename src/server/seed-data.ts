import type Database from "better-sqlite3";

export interface SeedCategory { id: string; slug: string; name: string; code: string; description: string; sortOrder: number; }
export interface SeedVariant { id: string; sku: string; label: string; packSize: string; pricePaise: number; compareAtPaise: number | null; stockQty: number; lowStockThreshold: number; }
export interface SeedProduct {
  id: string; slug: string; categorySlug: string; name: string; shortCode: string;
  shortDescription: string; description: string; specs: Record<string, string>;
  imageUrl: string; gallery: string[]; batchCode: string | null; featured: boolean; sortOrder: number;
  variants: SeedVariant[];
  document?: { id: string; batchCode: string; status: "available" | "missing" | "archived"; purityDemoValue: string; identityMethod: string; issuedDate: string; summary: string; };
}

export const seedCategories: SeedCategory[] = [
  { id: "nl-cat-std", slug: "standard-peptides", name: "Standard Peptides", code: "St", description: "Fictional analytical standards paired with lot lookup previews and tier pricing.", sortOrder: 1 },
  { id: "nl-cat-assay", slug: "assay-records", name: "Assay Records", code: "As", description: "Demonstrates available, archived and pending certificate states honestly.", sortOrder: 2 },
  { id: "nl-cat-kits", slug: "multi-pack-kits", name: "Multi-Pack Kits", code: "Kt", description: "Boxed packs illustrating Indian numbering and free-shipping threshold.", sortOrder: 3 },
  { id: "nl-cat-arch", slug: "archive-supplies", name: "Archive Supplies", code: "Ar", description: "Protective cases, tags and sleeves for multi-line demo ledger orders.", sortOrder: 4 },
];

export const seedProducts: SeedProduct[] = [
  {
    id: "prod-nl-101", slug: "nl-101-standard-ref", categorySlug: "standard-peptides",
    name: "NL-101 Standard Reference", shortCode: "NL-101",
    shortDescription: "Flagship ₹1,250 reference pack with downloadable NLA-2601-A sample PDF and 1/3/5/10 tier table.",
    description: "Fictional analytical standard created to test batch lookup disclosures, watermarked sample PDF downloads and quantity-discount boundaries matching checkout.",
    specs: { "Research Area": "Standard Peptides", "Demo Field": "99.3% (synthetic sample)" },
    imageUrl: "/images/prod-nl-101.webp", gallery: ["/images/prod-nl-101.webp"],
    batchCode: "NLA-2601-A", featured: true, sortOrder: 1,
    variants: [
      { id: "var-nl-101-5mg", sku: "NL101-5", label: "5 mg pack", packSize: "5 mg", pricePaise: 125000, compareAtPaise: 149000, stockQty: 30, lowStockThreshold: 5 },
      { id: "var-nl-101-10mg", sku: "NL101-10", label: "10 mg pack", packSize: "10 mg", pricePaise: 229000, compareAtPaise: null, stockQty: 12, lowStockThreshold: 4 },
      { id: "var-nl-101-20mg", sku: "NL101-20", label: "20 mg pack", packSize: "20 mg", pricePaise: 399000, compareAtPaise: null, stockQty: 0, lowStockThreshold: 3 },
    ],
    document: { id: "doc-nla-2601-a", batchCode: "NLA-2601-A", status: "available", purityDemoValue: "99.3% (sample)", identityMethod: "Synthetic LC-MS placeholder", issuedDate: "2026-10-18", summary: "Watermarked sample record for NL-101 lot NLA-2601-A." },
  },
  {
    id: "prod-nl-102", slug: "nl-102-control-fragment", categorySlug: "standard-peptides",
    name: "NL-102 Control Fragment", shortCode: "NL-102",
    shortDescription: "₹750 entry pack paired with lot NLA-2602-B sample certificate.",
    description: "Exercises exact two-line cart/order totals (2 × ₹1,250 + 1 × ₹750 = ₹3,250).",
    specs: { "Research Area": "Standard Peptides" },
    imageUrl: "/images/prod-nl-102.webp", gallery: ["/images/prod-nl-102.webp"],
    batchCode: "NLA-2602-B", featured: true, sortOrder: 2,
    variants: [
      { id: "var-nl-102-2mg", sku: "NL102-2", label: "2 mg pack", packSize: "2 mg", pricePaise: 75000, compareAtPaise: null, stockQty: 28, lowStockThreshold: 5 },
      { id: "var-nl-102-5mg", sku: "NL102-5", label: "5 mg pack", packSize: "5 mg", pricePaise: 145000, compareAtPaise: 165000, stockQty: 14, lowStockThreshold: 4 },
    ],
    document: { id: "doc-nla-2602-b", batchCode: "NLA-2602-B", status: "available", purityDemoValue: "99.1% (sample)", identityMethod: "Synthetic RP-HPLC", issuedDate: "2026-10-25", summary: "Watermarked sample record for NL-102 lot NLA-2602-B." },
  },
  {
    id: "prod-nl-103", slug: "nl-103-cyclic-standard", categorySlug: "standard-peptides",
    name: "NL-103 Cyclic Standard", shortCode: "NL-103",
    shortDescription: "Low-stock 5 mg pack illustrating atomic stock guards.",
    description: "Seeded with 1 unit remaining on 5 mg pack.",
    specs: { "Research Area": "Standard Peptides" },
    imageUrl: "/images/prod-nl-103.webp", gallery: ["/images/prod-nl-103.webp"],
    batchCode: "NLA-2603-C", featured: true, sortOrder: 3,
    variants: [
      { id: "var-nl-103-5mg", sku: "NL103-5", label: "5 mg pack", packSize: "5 mg", pricePaise: 215000, compareAtPaise: null, stockQty: 1, lowStockThreshold: 3 },
      { id: "var-nl-103-10mg", sku: "NL103-10", label: "10 mg pack", packSize: "10 mg", pricePaise: 379000, compareAtPaise: null, stockQty: 10, lowStockThreshold: 3 },
    ],
    document: { id: "doc-nla-2603-c", batchCode: "NLA-2603-C", status: "available", purityDemoValue: "98.9% (sample)", identityMethod: "Synthetic MS", issuedDate: "2026-11-03", summary: "Watermarked sample record for NL-103." },
  },
  {
    id: "prod-nl-104", slug: "nl-104-linear-marker", categorySlug: "standard-peptides",
    name: "NL-104 Linear Marker", shortCode: "NL-104",
    shortDescription: "Balanced stock reference standard for pack-price comparisons.",
    description: "Ideal for switching pack sizes in the unit-price comparison tool.",
    specs: { "Research Area": "Standard Peptides" },
    imageUrl: "/images/prod-nl-104.webp", gallery: ["/images/prod-nl-104.webp"],
    batchCode: "NLA-2604-D", featured: false, sortOrder: 4,
    variants: [
      { id: "var-nl-104-5mg", sku: "NL104-5", label: "5 mg pack", packSize: "5 mg", pricePaise: 185000, compareAtPaise: null, stockQty: 20, lowStockThreshold: 4 },
      { id: "var-nl-104-15mg", sku: "NL104-15", label: "15 mg pack", packSize: "15 mg", pricePaise: 465000, compareAtPaise: 515000, stockQty: 8, lowStockThreshold: 3 },
    ],
    document: { id: "doc-nla-2604-d", batchCode: "NLA-2604-D", status: "available", purityDemoValue: "99.2% (sample)", identityMethod: "Synthetic LC-UV", issuedDate: "2026-11-10", summary: "Watermarked sample record for NL-104." },
  },
  {
    id: "prod-nl-201", slug: "nl-201-assay-standard", categorySlug: "assay-records",
    name: "NL-201 Assay Standard", shortCode: "NL-201",
    shortDescription: "Available certificate NLA-2605-M with tabular volume tiers.",
    description: "Demonstrates clean ledger rows and sample PDF download.",
    specs: { "Research Area": "Assay Records" },
    imageUrl: "/images/prod-nl-201.webp", gallery: ["/images/prod-nl-201.webp"],
    batchCode: "NLA-2605-M", featured: true, sortOrder: 5,
    variants: [
      { id: "var-nl-201-5mg", sku: "NL201-5", label: "5 mg pack", packSize: "5 mg", pricePaise: 279000, compareAtPaise: null, stockQty: 15, lowStockThreshold: 4 },
      { id: "var-nl-201-10mg", sku: "NL201-10", label: "10 mg pack", packSize: "10 mg", pricePaise: 499000, compareAtPaise: null, stockQty: 11, lowStockThreshold: 3 },
    ],
    document: { id: "doc-nla-2605-m", batchCode: "NLA-2605-M", status: "available", purityDemoValue: "99.4% (sample)", identityMethod: "Synthetic LC-MS", issuedDate: "2026-11-17", summary: "Watermarked sample record for NL-201." },
  },
  {
    id: "prod-nl-202", slug: "nl-202-gradient-ref", categorySlug: "assay-records",
    name: "NL-202 Gradient Reference", shortCode: "NL-202",
    shortDescription: "Multi-pack gradient reference with volume discounts.",
    description: "Fictional gradient reference for catalogue and certificate tests.",
    specs: { "Research Area": "Assay Records" },
    imageUrl: "/images/prod-nl-202.webp", gallery: ["/images/prod-nl-202.webp"],
    batchCode: "NLA-2606-G", featured: false, sortOrder: 6,
    variants: [
      { id: "var-nl-202-10", sku: "NL202-10", label: "10 mg pack", packSize: "10 mg", pricePaise: 325000, compareAtPaise: null, stockQty: 18, lowStockThreshold: 4 },
    ],
    document: { id: "doc-nla-2606-g", batchCode: "NLA-2606-G", status: "available", purityDemoValue: "99.0% (sample)", identityMethod: "Synthetic HPLC", issuedDate: "2026-11-24", summary: "Watermarked sample record for NL-202." },
  },
  {
    id: "prod-nl-203", slug: "nl-203-archived-lot", categorySlug: "assay-records",
    name: "NL-203 Archived Lot (OOS)", shortCode: "NL-203",
    shortDescription: "Zero-stock archived batch record for restock testing.",
    description: "Demonstrates honest archived lot lookup and blocked purchasing.",
    specs: { "Research Area": "Assay Records" },
    imageUrl: "/images/prod-nl-203.webp", gallery: ["/images/prod-nl-203.webp"],
    batchCode: "NLA-2607-R", featured: false, sortOrder: 7,
    variants: [
      { id: "var-nl-203-5", sku: "NL203-5", label: "5 mg pack", packSize: "5 mg", pricePaise: 199000, compareAtPaise: null, stockQty: 0, lowStockThreshold: 3 },
    ],
    document: { id: "doc-nla-2607-r", batchCode: "NLA-2607-R", status: "archived", purityDemoValue: "Archived", identityMethod: "Historical note", issuedDate: "2026-08-22", summary: "Archived synthetic record." },
  },
  {
    id: "prod-nl-204", slug: "nl-204-pending-doc", categorySlug: "assay-records",
    name: "NL-204 Pending Lot Standard", shortCode: "NL-204",
    shortDescription: "Deliberately missing batch PDF (NLA-2608-P) for disclosure testing.",
    description: "Shows honest unavailable-record handling inside the homepage batch lookup.",
    specs: { "Research Area": "Assay Records" },
    imageUrl: "/images/prod-nl-204.webp", gallery: ["/images/prod-nl-204.webp"],
    batchCode: "NLA-2608-P", featured: true, sortOrder: 8,
    variants: [
      { id: "var-nl-204-5", sku: "NL204-5", label: "5 mg pack", packSize: "5 mg", pricePaise: 169000, compareAtPaise: null, stockQty: 14, lowStockThreshold: 3 },
    ],
    document: { id: "doc-nla-2608-p", batchCode: "NLA-2608-P", status: "missing", purityDemoValue: "Pending", identityMethod: "Not uploaded (demo)", issuedDate: "2026-12-03", summary: "Intentionally missing certificate for testing unknown/unavailable lookup." },
  },
  {
    id: "prod-nl-301", slug: "nl-301-tri-pack-kit", categorySlug: "multi-pack-kits",
    name: "NL-301 Tri-Pack Kit", shortCode: "NL-301",
    shortDescription: "Three-vial boxed specimen kit.",
    description: "Demonstrates kit-tier INR formatting.",
    specs: { "Contents": "3 placeholder vials" },
    imageUrl: "/images/prod-nl-301.webp", gallery: ["/images/prod-nl-301.webp"],
    batchCode: "NLA-2609-K", featured: false, sortOrder: 9,
    variants: [
      { id: "var-nl-301-3", sku: "NL301-3", label: "3-vial kit", packSize: "3×5 mg", pricePaise: 545000, compareAtPaise: 599000, stockQty: 8, lowStockThreshold: 3 },
    ],
    document: { id: "doc-nla-2609-k", batchCode: "NLA-2609-K", status: "available", purityDemoValue: "99.3% (sample)", identityMethod: "Composite placeholder", issuedDate: "2026-12-06", summary: "Sample kit record." },
  },
  {
    id: "prod-nl-302", slug: "nl-302-quartet-kit", categorySlug: "multi-pack-kits",
    name: "NL-302 Quartet Analytical Kit", shortCode: "NL-302",
    shortDescription: "Exceeds ₹12,000 free-shipping threshold on a single unit.",
    description: "Showcases Indian numbering (₹12,400) cleanly.",
    specs: { "Contents": "4 placeholder vials" },
    imageUrl: "/images/prod-nl-302.webp", gallery: ["/images/prod-nl-302.webp"],
    batchCode: "NLA-2610-Q", featured: false, sortOrder: 10,
    variants: [
      { id: "var-nl-302-4", sku: "NL302-4", label: "4-vial kit", packSize: "4×10 mg", pricePaise: 1240000, compareAtPaise: 1350000, stockQty: 5, lowStockThreshold: 2 },
    ],
    document: { id: "doc-nla-2610-q", batchCode: "NLA-2610-Q", status: "available", purityDemoValue: "99.2% (sample)", identityMethod: "Composite placeholder", issuedDate: "2026-12-09", summary: "Sample quartet record." },
  },
  {
    id: "prod-nl-303", slug: "nl-303-ledger-tray", categorySlug: "multi-pack-kits",
    name: "NL-303 Specimen Ledger Tray", shortCode: "NL-303",
    shortDescription: "No batch document row attached (hardware fixture).",
    description: "Exercises product detail page when no certificate exists.",
    specs: { "Type": "Demo tray" },
    imageUrl: "/images/prod-nl-303.webp", gallery: ["/images/prod-nl-303.webp"],
    batchCode: null, featured: false, sortOrder: 11,
    variants: [
      { id: "var-nl-303-10", sku: "NL303-10", label: "10-slot tray", packSize: "1 tray", pricePaise: 159000, compareAtPaise: null, stockQty: 19, lowStockThreshold: 4 },
    ],
  },
  {
    id: "prod-nl-401", slug: "nl-401-archive-case", categorySlug: "archive-supplies",
    name: "NL-401 Linen Archive Case", shortCode: "NL-401",
    shortDescription: "Demo vial archive case.",
    description: "Accessory fixture for multi-line carts.",
    specs: { "Capacity": "12 vials" },
    imageUrl: "/images/prod-nl-401.webp", gallery: ["/images/prod-nl-401.webp"],
    batchCode: "NLA-2611-A", featured: false, sortOrder: 12,
    variants: [
      { id: "var-nl-401-1", sku: "NL401-1", label: "Single case", packSize: "1 unit", pricePaise: 92000, compareAtPaise: null, stockQty: 24, lowStockThreshold: 5 },
    ],
  },
  {
    id: "prod-nl-402", slug: "nl-402-lot-label-set", categorySlug: "archive-supplies",
    name: "NL-402 Lot Label Ledger Set", shortCode: "NL-402",
    shortDescription: "100 printed placeholder lot tags.",
    description: "Low-cost fixture for checkout tests.",
    specs: { "Count": "100 tags" },
    imageUrl: "/images/prod-nl-402.webp", gallery: ["/images/prod-nl-402.webp"],
    batchCode: "NLA-2612-L", featured: false, sortOrder: 13,
    variants: [
      { id: "var-nl-402-100", sku: "NL402-100", label: "100-tag set", packSize: "100 pcs", pricePaise: 44000, compareAtPaise: null, stockQty: 40, lowStockThreshold: 8 },
    ],
  },
  {
    id: "prod-nl-403", slug: "nl-403-transit-sleeve", categorySlug: "archive-supplies",
    name: "NL-403 Protective Transit Sleeve", shortCode: "NL-403",
    shortDescription: "Low-stock transit sleeve pack.",
    description: "Completes the 14-item Nila Assay ledger.",
    specs: { "Count": "5 sleeves" },
    imageUrl: "/images/prod-nl-403.webp", gallery: ["/images/prod-nl-403.webp"],
    batchCode: "NLA-2613-S", featured: false, sortOrder: 14,
    variants: [
      { id: "var-nl-403-5", sku: "NL403-5", label: "5-sleeve pack", packSize: "5 units", pricePaise: 64000, compareAtPaise: null, stockQty: 2, lowStockThreshold: 5 },
    ],
  },
];

export function seedDatabase(db: Database.Database): void {
  const insertCat = db.prepare(`INSERT OR IGNORE INTO categories (id, slug, name, code, description, sort_order, active) VALUES (@id, @slug, @name, @code, @description, @sortOrder, 1)`);
  const findCat = db.prepare(`SELECT id FROM categories WHERE slug = ?`);
  const insertProd = db.prepare(`INSERT OR IGNORE INTO products (id, slug, category_id, name, short_code, short_description, description, specs_json, image_url, gallery_json, batch_code, featured, active, sort_order) VALUES (@id, @slug, @categoryId, @name, @shortCode, @shortDescription, @description, @specsJson, @imageUrl, @galleryJson, @batchCode, @featured, 1, @sortOrder)`);
  const insertVariant = db.prepare(`INSERT OR IGNORE INTO product_variants (id, product_id, sku, label, pack_size, price_paise, compare_at_paise, stock_qty, low_stock_threshold, image_url, sort_order, active) VALUES (@id, @productId, @sku, @label, @packSize, @pricePaise, @compareAtPaise, @stockQty, @lowStockThreshold, NULL, @sortOrder, 1)`);
  const insertDoc = db.prepare(`INSERT OR IGNORE INTO batch_documents (id, product_id, batch_code, status, purity_demo_value, identity_method, issued_date, summary) VALUES (@id, @productId, @batchCode, @status, @purityDemoValue, @identityMethod, @issuedDate, @summary)`);

  db.transaction(() => {
    for (const c of seedCategories) insertCat.run(c);
    for (const p of seedProducts) {
      const cat = findCat.get(p.categorySlug) as { id: string } | undefined;
      if (!cat) continue;
      insertProd.run({
        id: p.id, slug: p.slug, categoryId: cat.id, name: p.name, shortCode: p.shortCode,
        shortDescription: p.shortDescription, description: p.description, specsJson: JSON.stringify(p.specs),
        imageUrl: p.imageUrl, galleryJson: JSON.stringify(p.gallery), batchCode: p.batchCode,
        featured: p.featured ? 1 : 0, sortOrder: p.sortOrder,
      });
      p.variants.forEach((v, idx) => insertVariant.run({ ...v, productId: p.id, sortOrder: idx + 1 }));
      if (p.document) insertDoc.run({ ...p.document, productId: p.id });
    }
  })();
}
