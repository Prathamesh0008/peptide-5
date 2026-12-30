import { NextResponse } from "next/server";
import { revokeCurrentSession } from "@/server/auth";

export async function POST() {
  await revokeCurrentSession();
  return NextResponse.json({ ok: true });
}
