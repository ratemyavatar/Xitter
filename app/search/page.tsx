import Link from "next/link";
import { ArrowLeft, MoreHorizontal } from "lucide-react";
import { requireViewer } from "@/components/require-viewer";
import { AppShell } from "@/components/app-shell";
import { SearchBox } from "@/components/search-box";
import { Feed } from "@/components/feed";
import { getPosts } from "@/lib/db";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const viewer = await requireViewer();
  const { q = "" } = await searchParams;
  const posts = q ? getPosts({ mode: "search", query: q, viewerId: viewer.id }) : [];
  return <AppShell viewer={viewer}><div className="explore-search"><Link href="/explore" className="icon-button"><ArrowLeft size={20}/></Link><SearchBox initial={q}/><button className="icon-button"><MoreHorizontal size={20}/></button></div><nav className="tabs"><Link href={`/search?q=${encodeURIComponent(q)}`} className="tab active">Top</Link><Link href={`/search?q=${encodeURIComponent(q)}&f=live`} className="tab">Latest</Link><Link href={`/search?q=${encodeURIComponent(q)}&f=user`} className="tab">People</Link><Link href={`/search?q=${encodeURIComponent(q)}&f=media`} className="tab">Media</Link></nav><Feed posts={posts} viewerId={viewer.id} emptyTitle={q ? `No results for “${q}”` : "Search Xitter"} emptyText={q ? "Try searching for something else." : "Find posts, people, and conversations."}/></AppShell>;
}
