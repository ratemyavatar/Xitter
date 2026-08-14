"use client";

import { FormEvent, useState } from "react";
import { Check, Copy, KeyRound, Trash2 } from "lucide-react";
import type { ApiTokenSummary } from "@/lib/db";

export function ApiTokens({ initial }: { initial: ApiTokenSummary[] }) {
  const [tokens, setTokens] = useState(initial);
  const [revealed, setRevealed] = useState("");
  const [copied, setCopied] = useState(false);
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget; const name = new FormData(form).get("name");
    const response = await fetch("/api/v1/tokens", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name }) });
    if (!response.ok) return;
    const { data } = await response.json(); setRevealed(data.token); setTokens((current) => [{ id: data.id, name: data.name, prefix: data.prefix, lastUsedAt: data.lastUsedAt, expiresAt: data.expiresAt, createdAt: data.createdAt }, ...current]); form.reset();
  }
  async function revoke(id: string) { if (!(await fetch(`/api/v1/tokens/${id}`, { method: "DELETE" })).ok) return; setTokens((current) => current.filter((token) => token.id !== id)); }
  async function copy() { await navigator.clipboard.writeText(revealed); setCopied(true); setTimeout(() => setCopied(false), 1600); }
  return <section style={{ borderTop: "1px solid var(--border)" }}><h2 className="section-title">Developer API tokens</h2><p className="muted" style={{ margin: "-4px 16px 16px" }}>Use a Bearer token with the Xitter API. Tokens are stored as SHA-256 hashes.</p><form onSubmit={create} className="row" style={{ gap: 8, padding: "0 16px 16px" }}><div className="field" style={{ flex: 1 }}><input name="name" id="token-name" placeholder=" " required maxLength={50}/><label htmlFor="token-name">Token name</label></div><button className="primary-button blue" style={{ minHeight: 44 }}>Generate</button></form>{revealed && <div style={{ margin: "0 16px 16px", padding: 14, borderRadius: 12, background: "var(--accent-soft)" }}><strong>Copy this token now — it won’t be shown again.</strong><div className="row" style={{ gap: 8, marginTop: 9 }}><code style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>{revealed}</code><button className="icon-button" onClick={copy}>{copied ? <Check size={19}/> : <Copy size={19}/>}</button></div></div>}{tokens.map((token) => <div className="settings-row" key={token.id}><KeyRound size={21}/><span className="settings-copy"><strong>{token.name}</strong><span>{token.prefix} · {token.lastUsedAt ? "Last used recently" : "Never used"}</span></span><button className="icon-button" style={{ color: "var(--danger)" }} onClick={() => revoke(token.id)} aria-label={`Revoke ${token.name}`}><Trash2 size={19}/></button></div>)}</section>;
}
