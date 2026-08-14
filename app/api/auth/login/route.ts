import { verify } from "@node-rs/argon2";
import { NextResponse } from "next/server";
import { setSession } from "@/lib/auth";
import { getUserAuth } from "@/lib/db";
import { apiError } from "@/lib/api-response";
import { loginInput } from "@/lib/validation";

export async function POST(request: Request) {
  const parsed = loginInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "Invalid request", "Enter a valid email or username and password.");
  const user = getUserAuth(parsed.data.identifier);
  if (!user || !(await verify(user.password_hash, parsed.data.password))) return apiError(401, "Invalid credentials", "The username or password you entered is incorrect.");
  await setSession(user.id);
  return NextResponse.json({ data: { id: user.id, username: user.username } });
}
