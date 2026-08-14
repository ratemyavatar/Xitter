import { hash } from "@node-rs/argon2";
import { NextResponse } from "next/server";
import { setSession } from "@/lib/auth";
import { createUser, usernameOrEmailExists } from "@/lib/db";
import { apiError } from "@/lib/api-response";
import { registerInput } from "@/lib/validation";

export async function POST(request: Request) {
  const parsed = registerInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError(400, "Invalid request", parsed.error.issues[0]?.message ?? "Check your account details.");
  if (usernameOrEmailExists(parsed.data.username, parsed.data.email)) return apiError(409, "Account exists", "That email or username is already in use.");
  const passwordHash = await hash(parsed.data.password, { memoryCost: 19456, timeCost: 2, outputLen: 32, parallelism: 1 });
  const user = createUser({ ...parsed.data, passwordHash });
  await setSession(user.id);
  return NextResponse.json({ data: { id: user.id, username: user.username } }, { status: 201 });
}
