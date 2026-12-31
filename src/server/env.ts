import os from "node:os";
import path from "node:path";

export function isServerless(): boolean {
  return (
    process.env.VERCEL === "1" ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME)
  );
}

export function isLiveMode(): boolean {
  return process.env.APP_MODE === "live";
}

export function isFeesDisabledForTest(): boolean {
  return (
    process.env.DISABLE_FEES_FOR_TEST === "true" && process.env.APP_MODE !== "live"
  );
}

export function getDatabasePath(): string {
  const configured = process.env.DATABASE_PATH;
  if (configured) {
    return path.isAbsolute(configured)
      ? configured
      : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
  }
  if (isServerless()) {
    return path.join(os.tmpdir(), "nila-assay-data", "nila-assay.sqlite");
  }
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), "./data/nila-assay.sqlite");
}

export function getOutboxDir(): string {
  const configured = process.env.OUTBOX_DIR;
  if (configured) {
    return path.isAbsolute(configured)
      ? configured
      : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
  }
  if (isServerless()) {
    return path.join(os.tmpdir(), "nila-assay-storage", "outbox");
  }
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), "./storage/outbox");
}

export function getDocumentsDir(): string {
  const configured = process.env.DOCUMENTS_DIR;
  if (configured) {
    return path.isAbsolute(configured)
      ? configured
      : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
  }
  if (isServerless()) {
    return path.join(os.tmpdir(), "nila-assay-storage", "documents");
  }
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), "./storage/documents");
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
  if (process.env.SITE_URL) {
    return process.env.SITE_URL.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`.replace(/\/+$/, "");
  }
  return "http://127.0.0.1:3004";
}

export function getCookiePrefix(): string {
  return process.env.COOKIE_PREFIX || "nila_assay";
}

export function isSecureCookie(): boolean {
  return (
    process.env.NODE_ENV === "production" && getSiteUrl().startsWith("https://")
  );
}
