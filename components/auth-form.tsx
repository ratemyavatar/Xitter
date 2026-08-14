"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    const body = mode === "login" ? { identifier: form.get("identifier"), password: form.get("password") } : { name: form.get("name"), username: form.get("username"), email: form.get("email"), password: form.get("password") };
    const response = await fetch(`/api/auth/${mode === "login" ? "login" : "register"}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!response.ok) { const payload = await response.json().catch(() => null); setError(payload?.errors?.[0]?.detail ?? "Something went wrong."); setBusy(false); return; }
    router.push("/"); router.refresh();
  }
  return <form className="auth-form" onSubmit={submit}>
    {mode === "signup" && <><div className="field"><input id="name" name="name" placeholder=" " required maxLength={50}/><label htmlFor="name">Name</label></div><div className="field"><input id="username" name="username" placeholder=" " required minLength={3} maxLength={15} pattern="[a-zA-Z0-9_]+"/><label htmlFor="username">Username</label></div><div className="field"><input id="email" name="email" type="email" placeholder=" " required/><label htmlFor="email">Email</label></div></>}
    {mode === "login" && <div className="field"><input id="identifier" name="identifier" placeholder=" " required/><label htmlFor="identifier">Email or username</label></div>}
    <div className="field"><input id="password" name="password" type="password" placeholder=" " required minLength={mode === "signup" ? 8 : 6}/><label htmlFor="password">Password</label></div>
    {error && <div className="auth-error" role="alert">{error}</div>}
    <button className="auth-pill" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}</button>
    {mode === "login" && <p className="muted" style={{ textAlign: "center" }}>Demo login: <strong style={{ color: "var(--text)" }}>demo@xitter.local</strong> / <strong style={{ color: "var(--text)" }}>demo1234</strong></p>}
    <p className="auth-switch">{mode === "login" ? "Don't have an account? " : "Already have an account? "}<Link href={mode === "login" ? "/signup" : "/login"}>{mode === "login" ? "Sign up" : "Log in"}</Link></p>
  </form>;
}
