import Link from "next/link";
import { Settings } from "lucide-react";
import { requireViewer } from "@/components/require-viewer";
import { AppShell } from "@/components/app-shell";
import { SearchBox } from "@/components/search-box";
import { Feed } from "@/components/feed";
import { getPosts, getTrends } from "@/lib/db";
import { formatCount } from "@/lib/format";

export default async function ExplorePage() {
  const viewer = await requireViewer();
  const trends = getTrends();
  const posts = getPosts({ viewerId: viewer.id, limit: 4 });
  return <AppShell viewer={viewer}>
    <div className="explore-search"><SearchBox /><Link href="/settings" className="icon-button"><Settings size={20}/></Link></div>
    <nav className="tabs"><Link className="tab active" href="/explore">For you</Link><Link className="tab" href="/explore?tab=trending">Trending</Link><Link className="tab" href="/explore?tab=news">News</Link><Link className="tab" href="/explore?tab=sports">Sports</Link><Link className="tab" href="/explore?tab=entertainment">Entertainment</Link></nav>
    <section className="hero-topic"><small>LIVE · Trending now</small><h2>Detroit’s riverfront keeps growing</h2><span>Local conversations and updates</span></section>
    <h2 className="section-title">Trends for you</h2>
    {trends.map((trend, index) => <Link href={`/search?q=${encodeURIComponent(trend.name)}`} className="trend-row" key={trend.name}><span className="category">{index + 1} · {trend.category}</span><strong>{trend.name}</strong><span className="count">{formatCount(trend.posts)} posts</span></Link>)}
    <h2 className="section-title" style={{ borderTop: "1px solid var(--border)" }}>Today’s stories</h2>
    <Feed posts={posts} viewerId={viewer.id}/>
  </AppShell>;
}
