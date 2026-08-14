import { NextResponse } from "next/server";
import { getRequestUserId } from "@/lib/auth";
import { getMessages, sendMessage } from "@/lib/db";
import { apiError, unauthorized } from "@/lib/api-response";

export async function GET(request: Request, context: { params: Promise<{ conversationId: string }> }) {
  const viewerId = await getRequestUserId(request);
  if (!viewerId) return unauthorized();
  const { conversationId } = await context.params;
  return NextResponse.json({ data: getMessages(conversationId, viewerId) });
}

export async function POST(request: Request, context: { params: Promise<{ conversationId: string }> }) {
  const viewerId = await getRequestUserId(request);
  if (!viewerId) return unauthorized();
  const { conversationId } = await context.params;
  const text = (await request.json().catch(() => null) as { text?: string } | null)?.text?.trim();
  if (!text || text.length > 10_000) return apiError(400, "Invalid Request", "A message is required.");
  const message = sendMessage(conversationId, viewerId, text);
  if (!message) return apiError(403, "Forbidden", "You are not a member of this conversation.");
  return NextResponse.json({ data: message }, { status: 201 });
}
