import { NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { setFollow } from "@/lib/db";
import { apiError, unauthorized } from "@/lib/api-response";

export async function DELETE(request: Request, context: { params: Promise<{ id: string; targetId: string }> }) {
  const viewerId = await getRequestUserId(request);
  if (!viewerId) return unauthorized();
  const { id, targetId } = await context.params;
  if (id !== viewerId) return apiError(403, "Forbidden", "You cannot unfollow from another user's account.");
  setFollow(viewerId, targetId, false);
  return NextResponse.json({ data: { following: false } });
}
