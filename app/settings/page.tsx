import { ChevronRight, KeyRound, Lock, Paintbrush, UserRound } from "lucide-react";
import { requireViewer } from "@/components/require-viewer";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { LogoutButton } from "@/components/logout-button";
import { ApiTokens } from "@/components/api-tokens";
import { getApiTokens } from "@/lib/db";

export default async function SettingsPage() {
  const viewer = await requireViewer();
  const rows = [{ icon: UserRound, title: "Your account", text: "See account information and change your password" }, { icon: Lock, title: "Privacy and safety", text: "Manage what you see and who can interact with you" }, { icon: KeyRound, title: "Security and account access", text: "Manage security and connected applications" }];
  return <AppShell viewer={viewer}><PageHeader title="Settings"/><h2 className="section-title">Settings and privacy</h2>{rows.map(({ icon: Icon, title, text }) => <div className="settings-row" key={title}><Icon size={22}/><span className="settings-copy"><strong>{title}</strong><span>{text}</span></span><ChevronRight size={20} className="muted"/></div>)}<div className="settings-row" style={{ cursor: "default" }}><Paintbrush size={22}/><span className="settings-copy"><strong>Display</strong><span>Customize your Xitter experience</span></span></div><ThemeSwitcher/><ApiTokens initial={getApiTokens(viewer.id)}/><LogoutButton/></AppShell>;
}
