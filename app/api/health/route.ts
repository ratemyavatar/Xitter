import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  db.prepare("SELECT 1").get();
  return NextResponse.json({ status: "ok", service: "xitter", version: "0.1.0", time: new Date().toISOString() });
}
