import { NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { getUserByUsername } from "@/lib/db";
import { apiError } from "@/lib/api-response";
import { toXApiUser } from "@/lib/x-api";

export async function GET(request: Request, context: { params: Promise<{ username: string }> }) {
  const { username } = await context.params;
  const viewerId = await getRequestUserId(request);
  const user = getUserByUsername(username, viewerId ?? undefined);
  if (!user) return apiError(404, "Not Found", "The requested user does not exist.");
  return NextResponse.json({ data: toXApiUser(user) });
}
