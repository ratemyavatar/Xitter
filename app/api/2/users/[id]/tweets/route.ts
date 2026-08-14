import { NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { getPosts, getUserById } from "@/lib/db";
import { apiError } from "@/lib/api-response";
import { postEnvelope } from "@/lib/x-api";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const viewerId = await getRequestUserId(request);
  const user = getUserById(id, viewerId ?? undefined);
  if (!user) return apiError(404, "Not Found", "The requested user was not found.");
  return NextResponse.json(postEnvelope(getPosts({ mode: "replies", username: user.username, viewerId: viewerId ?? undefined })));
}
