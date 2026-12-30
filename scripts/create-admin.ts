import crypto from "node:crypto";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { hashPassword } from "../src/server/auth";
import { getDb, closeDb } from "../src/server/db";
import { emailSchema } from "../src/lib/validation";

async function main() {
  let email = process.env.ADMIN_EMAIL?.trim() ?? "";
  let name = process.env.ADMIN_NAME?.trim() || "Local Admin";
  let password = process.env.ADMIN_PASSWORD ?? "";

  if (!email || !password) {
    const rl = readline.createInterface({ input, output });
    try {
      if (!email) email = (await rl.question("Admin email: ")).trim();
      if (!process.env.ADMIN_NAME) {
        const enteredName = (await rl.question("Admin name [Local Admin]: ")).trim();
        if (enteredName) name = enteredName;
      }
      if (!password) {
        password = await rl.question("Admin password (min 10 chars): ");
      }
    } finally {
      rl.close();
    }
  }

  const parsedEmail = emailSchema.safeParse(email);
  if (!parsedEmail.success) {
    throw new Error("Invalid admin email address.");
  }
  if (password.length < 10) {
    throw new Error("Admin password must be at least 10 characters.");
  }

  const db = getDb();
  const passwordHash = await hashPassword(password);
  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(parsedEmail.data) as { id: string } | undefined;

  if (existing) {
    db.prepare(
      `UPDATE users SET name = ?, password_hash = ?, role = 'admin', updated_at = datetime('now') WHERE id = ?`
    ).run(name, passwordHash, existing.id);
    console.log(`Updated existing account to admin: ${parsedEmail.data}`);
  } else {
    db.prepare(
      `INSERT INTO users (id, name, email, phone, institution, password_hash, role) VALUES (?, ?, ?, '', '', ?, 'admin')`
    ).run(crypto.randomUUID(), name, parsedEmail.data, passwordHash);
    console.log(`Created local admin account: ${parsedEmail.data}`);
  }
  closeDb();
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
