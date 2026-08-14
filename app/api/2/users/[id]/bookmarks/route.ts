import { NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { getPosts, setPostAction } from "@/lib/db";
import { apiError, unauthorized } from "@/lib/api-response";
import { postEnvelope } from "@/lib/x-api";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewerId = await getRequestUserId(request);
  if (!viewerId) return unauthorized();
  const { id } = await context.params;
  if (id !== viewerId) return apiError(403, "Forbidden", "Bookmarks are private.");
  return NextResponse.json(postEnvelope(getPosts({ mode: "bookmarks", viewerId })));
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewerId = await getRequestUserId(request);
  if (!viewerId) return unauthorized();
  const { id } = await context.params;
  if (id !== viewerId) return apiError(403, "Forbidden", "You cannot add bookmarks for another user.");
  const tweetId = (await request.json().catch(() => null) as { tweet_id?: string } | null)?.tweet_id;
  if (!tweetId || !setPostAction("bookmarks", viewerId, tweetId, true)) return apiError(404, "Not Found", "The requested Post was not found.");
  return NextResponse.json({ data: { bookmarked: true } });
}
