import { Bot, Sparkles } from "lucide-react";
import { requireViewer } from "@/components/require-viewer";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";

export default async function GrokPage() {
  const viewer = await requireViewer();
  return <AppShell viewer={viewer}><PageHeader title="Grok"/><section style={{ minHeight: "calc(100vh - 54px)", display: "grid", alignContent: "center", justifyItems: "center", padding: 30, textAlign: "center" }}><div style={{ width: 70, height: 70, display: "grid", placeItems: "center", borderRadius: 20, background: "linear-gradient(135deg,var(--accent),#7856ff)", color: "white" }}><Bot size={38}/></div><h1 style={{ marginBottom: 4 }}>Ask anything</h1><p className="muted" style={{ maxWidth: 430 }}>Grok-style assistance is represented in the interface. Connect your preferred model through the server-side adapter to enable live answers.</p><div className="search-box" style={{ width: "min(480px, 100%)", height: 50, marginTop: 16 }}><Sparkles size={20}/><input placeholder="What do you want to know?"/><button className="primary-button blue">Ask</button></div></section></AppShell>;
}
