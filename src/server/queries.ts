import type Database from "better-sqlite3";
import { getDb } from "./db";

export interface CategoryRecord {
  id: string;
  slug: string;
  name: string;
  code: string;
  description: string;
  sortOrder: number;
  productCount: number;
}

export interface VariantRecord {
  id: string;
  productId: string;
  sku: string;
  label: string;
  packSize: string;
  pricePaise: number;
  compareAtPaise: number | null;
  stockQty: number;
  lowStockThreshold: number;
  imageUrl: string | null;
  sortOrder: number;
  active: boolean;
}

export interface BatchDocRecord {
  id: string;
  productId: string;
  productSlug: string;
  productName: string;
  shortCode: string;
  categoryName: string;
  categorySlug: string;
  batchCode: string;
  status: "available" | "missing" | "archived";
  purityDemoValue: string;
  identityMethod: string;
  issuedDate: string;
  summary: string;
}

export interface ProductRecord {
  id: string;
  slug: string;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  categoryCode: string;
  name: string;
  shortCode: string;
  shortDescription: string;
  description: string;
  specs: Record<string, string>;
  imageUrl: string;
  gallery: string[];
  batchCode: string | null;
  featured: boolean;
  active: boolean;
  sortOrder: number;
  variants: VariantRecord[];
  minPricePaise: number;
  maxPricePaise: number;
  totalStock: number;
  inStock: boolean;
  document: BatchDocRecord | null;
}

export interface CatalogueQueryOptions {
  search?: string;
  categorySlug?: string;
  inStockOnly?: boolean;
  featuredOnly?: boolean;
  sort?: "featured" | "price_asc" | "price_desc" | "name_asc";
  includeInactive?: boolean;
  limit?: number;
  offset?: number;
}

export function getCategories(
  db: Database.Database = getDb()
): CategoryRecord[] {
  const rows = db
    .prepare(
      `
      SELECT c.id, c.slug, c.name, c.code, c.description, c.sort_order,
             COUNT(CASE WHEN p.active = 1 THEN 1 END) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      WHERE c.active = 1
      GROUP BY c.id
      ORDER BY c.sort_order ASC, c.name ASC
    `
    )
    .all() as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    code: String(r.code),
    description: String(r.description),
    sortOrder: Number(r.sort_order),
    productCount: Number(r.product_count ?? 0),
  }));
}

function hydrateProducts(
  db: Database.Database,
  rows: Array<Record<string, unknown>>,
  includeInactiveVariants = false
): ProductRecord[] {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => String(r.id));
  const placeholders = ids.map(() => "?").join(",");

  const variantRows = db
    .prepare(
      `SELECT * FROM product_variants
       WHERE product_id IN (${placeholders}) ${includeInactiveVariants ? "" : "AND active = 1"}
       ORDER BY sort_order ASC, price_paise ASC`
    )
    .all(...ids) as Array<Record<string, unknown>>;

  const variantsByProduct = new Map<string, VariantRecord[]>();
  for (const v of variantRows) {
    const pid = String(v.product_id);
    const list = variantsByProduct.get(pid) ?? [];
    list.push({
      id: String(v.id),
      productId: pid,
      sku: String(v.sku),
      label: String(v.label),
      packSize: String(v.pack_size),
      pricePaise: Number(v.price_paise),
      compareAtPaise:
        v.compare_at_paise === null || v.compare_at_paise === undefined
          ? null
          : Number(v.compare_at_paise),
      stockQty: Number(v.stock_qty),
      lowStockThreshold: Number(v.low_stock_threshold),
      imageUrl: v.image_url ? String(v.image_url) : null,
      sortOrder: Number(v.sort_order),
      active: Boolean(v.active),
    });
    variantsByProduct.set(pid, list);
  }

  const docRows = db
    .prepare(
      `
      SELECT d.*, p.slug as product_slug, p.name as product_name, p.short_code,
             c.name as category_name, c.slug as category_slug
      FROM batch_documents d
      JOIN products p ON p.id = d.product_id
      JOIN categories c ON c.id = p.category_id
      WHERE d.product_id IN (${placeholders})
      ORDER BY d.issued_date DESC, d.created_at DESC
    `
    )
    .all(...ids) as Array<Record<string, unknown>>;

  const docByProduct = new Map<string, BatchDocRecord>();
  for (const d of docRows) {
    const pid = String(d.product_id);
    if (docByProduct.has(pid)) continue;
    docByProduct.set(pid, {
      id: String(d.id),
      productId: pid,
      productSlug: String(d.product_slug),
      productName: String(d.product_name),
      shortCode: String(d.short_code),
      categoryName: String(d.category_name),
      categorySlug: String(d.category_slug),
      batchCode: String(d.batch_code),
      status: String(d.status) as "available" | "missing" | "archived",
      purityDemoValue: String(d.purity_demo_value),
      identityMethod: String(d.identity_method),
      issuedDate: String(d.issued_date),
      summary: String(d.summary),
    });
  }

  return rows.map((r) => {
    const id = String(r.id);
    const variants = variantsByProduct.get(id) ?? [];
    const prices = variants.map((v) => v.pricePaise);
    const totalStock = variants.reduce((acc, v) => acc + v.stockQty, 0);
    let specs: Record<string, string> = {};
    let gallery: string[] = [];
    try {
      specs = JSON.parse(String(r.specs_json ?? "{}"));
    } catch {
      specs = {};
    }
    try {
      gallery = JSON.parse(String(r.gallery_json ?? "[]"));
    } catch {
      gallery = [];
    }

    return {
      id,
      slug: String(r.slug),
      categoryId: String(r.category_id),
      categorySlug: String(r.category_slug),
      categoryName: String(r.category_name),
      categoryCode: String(r.category_code),
      name: String(r.name),
      shortCode: String(r.short_code),
      shortDescription: String(r.short_description),
      description: String(r.description),
      specs,
      imageUrl: String(r.image_url),
      gallery: gallery.length > 0 ? gallery : [String(r.image_url)],
      batchCode: r.batch_code ? String(r.batch_code) : null,
      featured: Boolean(r.featured),
      active: Boolean(r.active),
      sortOrder: Number(r.sort_order),
      variants,
      minPricePaise: prices.length > 0 ? Math.min(...prices) : 0,
      maxPricePaise: prices.length > 0 ? Math.max(...prices) : 0,
      totalStock,
      inStock: totalStock > 0,
      document: docByProduct.get(id) ?? null,
    };
  });
}

export function getProducts(
  options: CatalogueQueryOptions = {},
  db: Database.Database = getDb()
): ProductRecord[] {
  const where: string[] = [];
  const params: unknown[] = [];

  if (!options.includeInactive) {
    where.push("p.active = 1");
  }
  if (options.categorySlug) {
    where.push("c.slug = ?");
    params.push(options.categorySlug);
  }
  if (options.featuredOnly) {
    where.push("p.featured = 1");
  }
  if (options.search && options.search.trim().length > 0) {
    const q = `%${options.search.trim().toLowerCase()}%`;
    where.push(
      `(LOWER(p.name) LIKE ? OR LOWER(p.short_code) LIKE ? OR LOWER(p.short_description) LIKE ? OR LOWER(COALESCE(p.batch_code, '')) LIKE ? OR LOWER(c.name) LIKE ?)`
    );
    params.push(q, q, q, q, q);
  }

  const sql = `
    SELECT p.*, c.slug as category_slug, c.name as category_name, c.code as category_code
    FROM products p
    JOIN categories c ON c.id = p.category_id
    ${where.length > 0 ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY p.sort_order ASC, p.name ASC
  `;

  const rows = db.prepare(sql).all(...params) as Array<Record<string, unknown>>;
  let products = hydrateProducts(db, rows, Boolean(options.includeInactive));

  if (options.inStockOnly) {
    products = products.filter((p) => p.inStock);
  }

  switch (options.sort) {
    case "price_asc":
      products.sort((a, b) => a.minPricePaise - b.minPricePaise);
      break;
    case "price_desc":
      products.sort((a, b) => b.minPricePaise - a.minPricePaise);
      break;
    case "name_asc":
      products.sort((a, b) => a.name.localeCompare(b.name));
      break;
    default:
      products.sort(
        (a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder
      );
  }

  const start = options.offset ?? 0;
  if (options.limit && options.limit > 0) {
    return products.slice(start, start + options.limit);
  }
  return products.slice(start);
}

export function getProductBySlug(
  slug: string,
  db: Database.Database = getDb()
): ProductRecord | null {
  const row = db
    .prepare(
      `
      SELECT p.*, c.slug as category_slug, c.name as category_name, c.code as category_code
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.slug = ? AND p.active = 1
    `
    )
    .get(slug) as Record<string, unknown> | undefined;

  if (!row) return null;
  return hydrateProducts(db, [row])[0] ?? null;
}

export function getRelatedProducts(
  product: ProductRecord,
  limit = 4,
  db: Database.Database = getDb()
): ProductRecord[] {
  const sameCategory = getProducts(
    { categorySlug: product.categorySlug },
    db
  ).filter((p) => p.id !== product.id);
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);

  const others = getProducts({}, db).filter(
    (p) => p.id !== product.id && p.categorySlug !== product.categorySlug
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function getAllBatchDocuments(
  search = "",
  db: Database.Database = getDb()
): BatchDocRecord[] {
  const q = search.trim().toLowerCase();
  const rows = db
    .prepare(
      `
      SELECT d.*, p.slug as product_slug, p.name as product_name, p.short_code,
             c.name as category_name, c.slug as category_slug
      FROM batch_documents d
      JOIN products p ON p.id = d.product_id
      JOIN categories c ON c.id = p.category_id
      ORDER BY d.issued_date DESC, d.batch_code ASC
    `
    )
    .all() as Array<Record<string, unknown>>;

  const docs: BatchDocRecord[] = rows.map((d) => ({
    id: String(d.id),
    productId: String(d.product_id),
    productSlug: String(d.product_slug),
    productName: String(d.product_name),
    shortCode: String(d.short_code),
    categoryName: String(d.category_name),
    categorySlug: String(d.category_slug),
    batchCode: String(d.batch_code),
    status: String(d.status) as "available" | "missing" | "archived",
    purityDemoValue: String(d.purity_demo_value),
    identityMethod: String(d.identity_method),
    issuedDate: String(d.issued_date),
    summary: String(d.summary),
  }));

  if (!q) return docs;
  return docs.filter(
    (d) =>
      d.batchCode.toLowerCase().includes(q) ||
      d.productName.toLowerCase().includes(q) ||
      d.shortCode.toLowerCase().includes(q) ||
      d.categoryName.toLowerCase().includes(q)
  );
}

export function getBatchDocumentById(
  id: string,
  db: Database.Database = getDb()
): BatchDocRecord | null {
  const row = db
    .prepare(
      `
      SELECT d.*, p.slug as product_slug, p.name as product_name, p.short_code,
             c.name as category_name, c.slug as category_slug
      FROM batch_documents d
      JOIN products p ON p.id = d.product_id
      JOIN categories c ON c.id = p.category_id
      WHERE d.id = ?
    `
    )
    .get(id) as Record<string, unknown> | undefined;

  if (!row) return null;
  return {
    id: String(row.id),
    productId: String(row.product_id),
    productSlug: String(row.product_slug),
    productName: String(row.product_name),
    shortCode: String(row.short_code),
    categoryName: String(row.category_name),
    categorySlug: String(row.category_slug),
    batchCode: String(row.batch_code),
    status: String(row.status) as "available" | "missing" | "archived",
    purityDemoValue: String(row.purity_demo_value),
    identityMethod: String(row.identity_method),
    issuedDate: String(row.issued_date),
    summary: String(row.summary),
  };
}

export interface EnquiryRecord {
  id: string;
  type: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  batchCode: string;
  variantId: string;
  message: string;
  status: string;
  createdAt: string;
}

export function listEnquiries(
  db: Database.Database = getDb()
): EnquiryRecord[] {
  const rows = db
    .prepare(`SELECT * FROM enquiries ORDER BY created_at DESC, rowid DESC LIMIT 200`)
    .all() as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    type: String(r.type),
    name: String(r.name),
    email: String(r.email),
    phone: String(r.phone),
    subject: String(r.subject),
    batchCode: String(r.batch_code),
    variantId: String(r.variant_id),
    message: String(r.message),
    status: String(r.status),
    createdAt: String(r.created_at),
  }));
}

export function getAdminStats(db: Database.Database = getDb()) {
  const productCount = (
    db.prepare(`SELECT COUNT(*) as c FROM products`).get() as { c: number }
  ).c;
  const lowStockCount = (
    db
      .prepare(
        `SELECT COUNT(*) as c FROM product_variants WHERE active = 1 AND stock_qty <= low_stock_threshold`
      )
      .get() as { c: number }
  ).c;
  const orderCount = (
    db.prepare(`SELECT COUNT(*) as c FROM orders`).get() as { c: number }
  ).c;
  const openEnquiryCount = (
    db
      .prepare(`SELECT COUNT(*) as c FROM enquiries WHERE status != 'resolved'`)
      .get() as { c: number }
  ).c;
  return { productCount, lowStockCount, orderCount, openEnquiryCount };
}
