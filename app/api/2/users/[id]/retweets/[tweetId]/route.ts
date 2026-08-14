import { NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { setPostAction } from "@/lib/db";
import { apiError, unauthorized } from "@/lib/api-response";

export async function DELETE(request: Request, context: { params: Promise<{ id: string; tweetId: string }> }) {
  const viewerId = await getRequestUserId(request);
  if (!viewerId) return unauthorized();
  const { id, tweetId } = await context.params;
  if (id !== viewerId) return apiError(403, "Forbidden", "You cannot undo another user's repost.");
  setPostAction("reposts", viewerId, tweetId, false);
  return NextResponse.json({ data: { retweeted: false, reposted: false } });
}
