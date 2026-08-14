import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/auth";
import { deleteApiToken } from "@/lib/db";
import { apiError, unauthorized } from "@/lib/api-response";

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const viewerId = await getSessionUserId();
  if (!viewerId) return unauthorized();
  const { id } = await context.params;
  if (!deleteApiToken(viewerId, id)) return apiError(404, "Not Found", "The token was not found.");
  return NextResponse.json({ data: { revoked: true } });
}
