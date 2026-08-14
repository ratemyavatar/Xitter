import Link from "next/link";
import { Search, Users } from "lucide-react";
import { requireViewer } from "@/components/require-viewer";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";

const communities = [{ name: "Build in Public", description: "Share progress, lessons, launches, and the work behind the work.", members: "182K", color: "linear-gradient(135deg,#1d9bf0,#7856ff)", letter: "B" }, { name: "Detroit", description: "News, events, food, sports, and life across Metro Detroit.", members: "38K", color: "linear-gradient(135deg,#f4a261,#e63946)", letter: "D" }, { name: "Photography", description: "A place for photographers to share images and help each other grow.", members: "461K", color: "linear-gradient(135deg,#00ba7c,#075985)", letter: "P" }];

export default async function CommunitiesPage() {
  const viewer = await requireViewer();
  return <AppShell viewer={viewer}><PageHeader title="Communities"><button className="icon-button"><Search size={20}/></button><button className="icon-button"><Users size={20}/></button></PageHeader><nav className="tabs"><Link href="/communities" className="tab active">Home</Link><Link href="/communities?tab=explore" className="tab">Explore</Link></nav><h2 className="section-title">Discover Communities</h2>{communities.map((community) => <article className="community-card" key={community.name}><div className="community-art" style={{ background: community.color }}>{community.letter}</div><div><h3>{community.name}</h3><p>{community.description}</p><strong>{community.members}</strong> <span className="muted">Members</span></div><div className="spacer"/><button className="primary-button">Join</button></article>)}</AppShell>;
}
