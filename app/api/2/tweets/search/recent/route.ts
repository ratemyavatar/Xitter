import { NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { getPosts } from "@/lib/db";
import { apiError } from "@/lib/api-response";
import { postEnvelope } from "@/lib/x-api";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("query")?.trim();
  if (!query) return apiError(400, "Invalid Request", "A search query is required.");
  const viewerId = await getRequestUserId(request);
  return NextResponse.json(postEnvelope(getPosts({ mode: "search", query, viewerId: viewerId ?? undefined })));
}
