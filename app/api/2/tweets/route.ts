import { NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { createPost, getPostById } from "@/lib/db";
import { unauthorized, apiError } from "@/lib/api-response";
import { postInput } from "@/lib/validation";
import { toXApiPost, toXApiUser } from "@/lib/x-api";

export async function GET(request: Request) {
  const ids = new URL(request.url).searchParams.get("ids")?.split(",").filter(Boolean) ?? [];
  if (!ids.length) return apiError(400, "Invalid Request", "Provide one or more comma-separated ids.");
  const viewerId = await getRequestUserId(request);
  const posts = ids.slice(0, 100).map((id) => getPostById(id, viewerId ?? undefined)).filter((post) => post !== null);
  return NextResponse.json({ data: posts.map(toXApiPost), includes: { users: [...new Map(posts.map((post) => [post.author.id, post.author])).values()].map(toXApiUser) } });
}

export async function POST(request: Request) {
  const viewerId = await getRequestUserId(request);
  if (!viewerId) return unauthorized();
  const parsed = postInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "Invalid Request", parsed.error.issues[0]?.message ?? "Your Post could not be created.");
  const post = createPost(viewerId, {
    text: parsed.data.text,
    replyToId: parsed.data.reply?.in_reply_to_tweet_id,
    quoteId: parsed.data.quote_tweet_id,
  });
  return NextResponse.json({ data: toXApiPost(post) }, { status: 201 });
}
