import { NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { getUserById } from "@/lib/db";
import { unauthorized } from "@/lib/api-response";
import { toXApiUser } from "@/lib/x-api";

export async function GET(request: Request) {
  const viewerId = await getRequestUserId(request);
  if (!viewerId) return unauthorized();
  const viewer = getUserById(viewerId, viewerId);
  if (!viewer) return unauthorized();
  return NextResponse.json({ data: toXApiUser(viewer) });
}
