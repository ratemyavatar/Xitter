"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function DemoButton() {
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function enter() { setBusy(true); await fetch("/api/auth/demo", { method: "POST" }); router.refresh(); }
  return <button className="auth-pill blue" type="button" onClick={enter} disabled={busy}>{busy ? "Opening Xitter…" : "Explore the live demo"}</button>;
}
