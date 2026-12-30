import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { getDb, closeDb } from "../src/server/db";
import { getOutboxDir, getDocumentsDir } from "../src/server/env";
import { seedDatabase } from "../src/server/seed-data";

const ROOT = process.cwd();
const envPath = path.join(ROOT, ".env");
const envExamplePath = path.join(ROOT, ".env.example");

if (!fs.existsSync(envPath) && fs.existsSync(envExamplePath)) {
  const randomSecret = crypto.randomBytes(32).toString("hex");
  const content = fs
    .readFileSync(envExamplePath, "utf8")
    .replace("replace-with-at-least-32-random-characters", randomSecret);
  fs.writeFileSync(envPath, content, "utf8");
  console.log("Created .env from .env.example with a fresh random APP_SECRET.");
} else {
  console.log("Preserved existing .env file.");
}

fs.mkdirSync(getOutboxDir(), { recursive: true });
fs.mkdirSync(getDocumentsDir(), { recursive: true });
fs.mkdirSync(path.join(ROOT, "data"), { recursive: true });

const db = getDb();
seedDatabase(db);
const counts = {
  categories: (db.prepare("SELECT COUNT(*) as c FROM categories").get() as { c: number }).c,
  products: (db.prepare("SELECT COUNT(*) as c FROM products").get() as { c: number }).c,
  variants: (db.prepare("SELECT COUNT(*) as c FROM product_variants").get() as { c: number }).c,
  documents: (db.prepare("SELECT COUNT(*) as c FROM batch_documents").get() as { c: number }).c,
};
closeDb();

const heroAsset = path.join(ROOT, "public", "images", "nila-specimen.webp");
if (!fs.existsSync(heroAsset)) {
  execFileSync(
    process.execPath,
    ["--import", "tsx", path.join(ROOT, "scripts", "generate-assets.ts")],
    { stdio: "inherit" }
  );
}

console.log("Nila Assay setup complete (non-destructive).", counts);
