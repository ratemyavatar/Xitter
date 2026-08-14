import { NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { setPostAction } from "@/lib/db";
import { apiError, unauthorized } from "@/lib/api-response";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewerId = await getRequestUserId(request);
  if (!viewerId) return unauthorized();
  const { id } = await context.params;
  if (id !== viewerId) return apiError(403, "Forbidden", "You cannot like a Post for another user.");
  const tweetId = (await request.json().catch(() => null) as { tweet_id?: string } | null)?.tweet_id;
  if (!tweetId || !setPostAction("likes", viewerId, tweetId, true)) return apiError(404, "Not Found", "The requested Post was not found.");
  return NextResponse.json({ data: { liked: true } });
}
