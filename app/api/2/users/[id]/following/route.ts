import { NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { setFollow } from "@/lib/db";
import { apiError, unauthorized } from "@/lib/api-response";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewerId = await getRequestUserId(request);
  if (!viewerId) return unauthorized();
  const { id } = await context.params;
  if (id !== viewerId) return apiError(403, "Forbidden", "You cannot follow from another user's account.");
  const targetUserId = (await request.json().catch(() => null) as { target_user_id?: string } | null)?.target_user_id;
  if (!targetUserId || !setFollow(viewerId, targetUserId, true)) return apiError(400, "Invalid Request", "The requested follow could not be completed.");
  return NextResponse.json({ data: { following: true, pending_follow: false } });
}
