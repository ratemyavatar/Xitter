import { Check, Zap } from "lucide-react";
import { requireViewer } from "@/components/require-viewer";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";

export default async function PremiumPage() {
  const viewer = await requireViewer();
  return <AppShell viewer={viewer}><PageHeader title="Premium" back="/"/><section className="premium-hero"><Zap size={48} fill="currentColor"/><h1>Upgrade your experience</h1><p>Get creator tools, longer posts, fewer interruptions, and priority access to new features.</p><button className="primary-button blue" style={{ minHeight: 48, padding: "0 28px", fontSize: 16 }}>Subscribe</button></section><section style={{ padding: "8px 32px 40px" }}>{["Edit posts and publish longer content", "Upload longer, higher-quality video", "Prioritized replies and a verified badge", "Bookmark folders and reader mode", "Early access to new Xitter features"].map((item) => <div className="row" style={{ gap: 12, minHeight: 52 }} key={item}><Check size={21} color="var(--accent)"/><strong>{item}</strong></div>)}</section></AppShell>;
}
