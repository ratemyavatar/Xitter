import { NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { getPosts } from "@/lib/db";
import { apiError, unauthorized } from "@/lib/api-response";
import { postEnvelope } from "@/lib/x-api";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewerId = await getRequestUserId(request);
  if (!viewerId) return unauthorized();
  const { id } = await context.params;
  if (id !== viewerId) return apiError(403, "Forbidden", "This timeline belongs to the authenticated user.");
  return NextResponse.json(postEnvelope(getPosts({ mode: "following", viewerId })));
}
