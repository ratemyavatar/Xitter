import { NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { deletePost, getPostById } from "@/lib/db";
import { apiError, unauthorized } from "@/lib/api-response";
import { toXApiPost, toXApiUser } from "@/lib/x-api";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const viewerId = await getRequestUserId(request);
  const post = getPostById(id, viewerId ?? undefined);
  if (!post) return apiError(404, "Not Found", "The requested Post was not found.");
  return NextResponse.json({ data: toXApiPost(post), includes: { users: [toXApiUser(post.author)] } });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewerId = await getRequestUserId(request);
  if (!viewerId) return unauthorized();
  const { id } = await context.params;
  if (!deletePost(id, viewerId)) return apiError(403, "Forbidden", "You can only delete your own Posts.");
  return NextResponse.json({ data: { deleted: true } });
}
