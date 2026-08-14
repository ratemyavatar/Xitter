import { NextResponse } from "next/server";
import { setSession } from "@/lib/auth";

export async function POST() {
  await setSession("100000001");
  return NextResponse.json({ data: { authenticated: true } });
}
