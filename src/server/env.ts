import path from "node:path";

export function isLiveMode(): boolean {
  return process.env.APP_MODE === "live";
}

export function isFeesDisabledForTest(): boolean {
  return (
    process.env.DISABLE_FEES_FOR_TEST === "true" && process.env.APP_MODE !== "live"
  );
}

export function getDatabasePath(): string {
  const configured = process.env.DATABASE_PATH || "./data/nila-assay.sqlite";
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
}

export function getOutboxDir(): string {
  const configured = process.env.OUTBOX_DIR || "./storage/outbox";
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
}

export function getDocumentsDir(): string {
  const configured = process.env.DOCUMENTS_DIR || "./storage/documents";
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
}

export function getAppSecret(): string {
  const secret = process.env.APP_SECRET;
  if (secret && secret.length >= 16 && !secret.startsWith("replace-with-")) {
    return secret;
  }
  if (isLiveMode()) {
    throw new Error("APP_SECRET must be set to a strong random value in live mode.");
  }
  return "nila_assay-local-demo-fallback-secret-run-setup-to-randomize";
}

export function getSiteUrl(): string {
  return (process.env.SITE_URL || "http://127.0.0.1:3004").replace(/\/+$/, "");
}

export function getCookiePrefix(): string {
  return process.env.COOKIE_PREFIX || "nila_assay";
}

export function isSecureCookie(): boolean {
  return (
    process.env.NODE_ENV === "production" && getSiteUrl().startsWith("https://")
  );
}
