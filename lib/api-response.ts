import { NextResponse } from "next/server";

export function apiError(status: number, title: string, detail: string, type = "about:blank") {
  return NextResponse.json({ errors: [{ status, title, detail, type }] }, { status });
}

export function unauthorized() {
  return apiError(401, "Unauthorized", "An authenticated Xitter session is required.");
}
