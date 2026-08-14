"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  async function logout() { await fetch("/api/auth/logout", { method: "POST" }); router.push("/"); router.refresh(); }
  return <button className="settings-row" style={{ width: "100%", background: "transparent", color: "var(--danger)" }} onClick={logout}><LogOut size={21}/><span className="settings-copy" style={{ textAlign: "left" }}><strong>Log out</strong><span>Sign out of this account</span></span></button>;
}
