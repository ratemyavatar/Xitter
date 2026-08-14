import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { createApiToken, getApiTokens } from "@/lib/db";
import { apiError, unauthorized } from "@/lib/api-response";

export async function GET() {
  const viewerId = await getSessionUserId();
  if (!viewerId) return unauthorized();
  return NextResponse.json({ data: getApiTokens(viewerId) });
}

export async function POST(request: Request) {
  const viewerId = await getSessionUserId();
  if (!viewerId) return unauthorized();
  const body = await request.json().catch(() => null) as { name?: string; expires_in_days?: number } | null;
  const name = body?.name?.trim();
  if (!name || name.length > 50) return apiError(400, "Invalid Request", "Give this token a name of up to 50 characters.");
  const days = Math.min(Math.max(body?.expires_in_days ?? 90, 1), 365);
  const expiresAt = new Date(Date.now() + days * 86_400_000).toISOString();
  const result = createApiToken(viewerId, name, expiresAt);
  return NextResponse.json({ data: { ...result.record, token: result.token } }, { status: 201 });
}
