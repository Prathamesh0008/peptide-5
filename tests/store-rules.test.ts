import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { siteConfig } from "../src/config/site";
import { calculateOrderTotals } from "../src/lib/money";
import { createIsolatedDb } from "../src/server/db";
import { createOrderAtomic } from "../src/server/orders";
import { generateWatermarkedSamplePdf } from "../src/server/pdf";
import { seedDatabase } from "../src/server/seed-data";

const addr = {
  fullName: "Assay Buyer", email: "assay@example.com", phone: "9876543210",
  line1: "22 Mount Road Demo", city: "Chennai", state: "Tamil Nadu", pinCode: "600002",
};

test("quantity discount boundaries (1, 2, 3 -5%, 5 -10%, 10 -20%) match checkout", () => {
  const dbPath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "nla-tier-")), "t.sqlite");
  const db = createIsolatedDb(dbPath);
  seedDatabase(db);

  const lineBase = { variantId: "var-nl-101-5mg", productId: "prod-nl-101", sku: "NL101-5", productName: "NL-101", variantLabel: "5 mg", unitPricePaise: 125000 };
  for (const [qty, expectedPct] of [[1, 0], [2, 0], [3, 5], [5, 10], [10, 20]] as const) {
    const t = calculateOrderTotals([{ ...lineBase, qty }], { pricing: siteConfig.pricing });
    assert.equal(t.lines[0]?.discountPercent, expectedPct);
  }

  // Exact ₹3,250 test with fees & discounts off
  const res = createOrderAtomic(db, {
    idempotencyKey: "nla-idem-3250",
    paymentMethod: "demo_online",
    address: addr,
    disableFeesAndDiscounts: true,
    lines: [{ variantId: "var-nl-101-5mg", qty: 2 }, { variantId: "var-nl-102-2mg", qty: 1 }],
  });
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.order.totals.lines.length, 2);
    assert.equal(res.order.totals.unitCount, 3);
    assert.equal(res.order.totals.totalPaise, 325000);
  }
  // 10-pack tier checkout matches calculator total exactly
  const calc10 = calculateOrderTotals([{ ...lineBase, qty: 10 }], { pricing: siteConfig.pricing, paymentMethod: "demo_online" });
  const ord10 = createOrderAtomic(db, {
    idempotencyKey: "nla-idem-10",
    paymentMethod: "demo_online",
    address: addr,
    disableFeesAndDiscounts: false,
    lines: [{ variantId: "var-nl-101-5mg", qty: 10 }],
  });
  assert.equal(ord10.ok, true);
  if (ord10.ok) assert.equal(ord10.order.totals.totalPaise, calc10.totalPaise);
  db.close();
});

test("watermarked sample PDF output", async () => {
  const bytes = await generateWatermarkedSamplePdf({
    id: "d1", batchCode: "NLA-2601-A", productName: "NL-101 Standard", shortCode: "NL-101",
    categoryName: "Standard Peptides", status: "available", purityDemoValue: "99.3% (sample)",
    identityMethod: "Synthetic LC-MS", issuedDate: "2026-12-30", summary: "Demo watermarked record.",
  });
  assert.equal(Buffer.from(bytes.slice(0, 5)).toString("ascii"), "%PDF-");
});
