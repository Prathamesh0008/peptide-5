import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { siteConfig } from "@/config/site";
import { getOutboxDir } from "../env";

export interface OutboxMailMessage {
  id: string;
  kind:
    | "order_confirmation"
    | "order_status"
    | "password_reset"
    | "restock_request"
    | "batch_request"
    | "contact_ack";
  to: string;
  subject: string;
  bodyText: string;
  meta?: Record<string, string | number | boolean>;
  createdAt: string;
}

export async function sendMailPreview(
  input: Omit<OutboxMailMessage, "id" | "createdAt">
): Promise<{ ok: true; filePath: string; id: string }> {
  const outboxDir = getOutboxDir();
  fs.mkdirSync(outboxDir, { recursive: true });

  const id = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
  const createdAt = new Date().toISOString();
  const payload: OutboxMailMessage = {
    id,
    createdAt,
    ...input,
  };

  const safeKind = input.kind.replace(/[^a-z0-9_-]/gi, "");
  const filePath = path.join(outboxDir, `${safeKind}-${id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(payload, null, 2), "utf8");

  return { ok: true, filePath, id };
}

export function listRecentOutboxPreviews(limit = 20): OutboxMailMessage[] {
  const outboxDir = getOutboxDir();
  if (!fs.existsSync(outboxDir)) return [];

  const files = fs
    .readdirSync(outboxDir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => ({
      file: f,
      mtime: fs.statSync(path.join(outboxDir, f)).mtimeMs,
    }))
    .sort((a, b) => b.mtime - a.mtime)
    .slice(0, limit);

  const items: OutboxMailMessage[] = [];
  for (const entry of files) {
    try {
      const raw = fs.readFileSync(path.join(outboxDir, entry.file), "utf8");
      const parsed = JSON.parse(raw) as OutboxMailMessage;
      items.push(parsed);
    } catch {
      // Skip malformed preview file
    }
  }
  return items;
}

export function buildMailFooter(): string {
  return `\n---\n${siteConfig.name} (Local Demo Outbox Preview — not sent externally)\n`;
}
