import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { getUserById, getUserIdByApiToken } from "@/lib/db";
import type { User } from "@/lib/types";

const COOKIE_NAME = "xitter_session";
const key = new TextEncoder().encode(process.env.SESSION_SECRET ?? "development-only-xitter-secret-change-me");
const secureCookies = process.env.COOKIE_SECURE === "true" || (process.env.COOKIE_SECURE !== "false" && (process.env.APP_URL ?? "").startsWith("https://"));

export async function createSessionToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .setIssuer("xitter")
    .setAudience("xitter-web")
    .sign(key);
}

export async function setSession(userId: string) {
  const store = await cookies();
  store.set(COOKIE_NAME, await createSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: secureCookies,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.set(COOKIE_NAME, "", { httpOnly: true, sameSite: "lax", secure: secureCookies, path: "/", maxAge: 0 });
}

export async function getSessionUserId(): Promise<string | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key, { issuer: "xitter", audience: "xitter-web" });
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

export async function getRequestUserId(request: Request): Promise<string | null> {
  const authorization = request.headers.get("authorization");
  if (authorization?.toLowerCase().startsWith("bearer ")) {
    return getUserIdByApiToken(authorization.slice(7).trim());
  }
  return getSessionUserId();
}

export async function getViewer(): Promise<User | null> {
  const id = await getSessionUserId();
  return id ? getUserById(id, id) : null;
}
