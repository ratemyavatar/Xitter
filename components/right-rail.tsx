import Link from "next/link";
import { MoreHorizontal } from "lucide-react";
import { SearchBox } from "@/components/search-box";
import { Avatar } from "@/components/avatar";
import { VerifiedBadge } from "@/components/verified-badge";
import { FollowButton } from "@/components/follow-button";
import { getSuggestedUsers, getTrends } from "@/lib/db";
import { formatCount } from "@/lib/format";
import type { User } from "@/lib/types";

export function RightRail({ viewer, search = true }: { viewer: User; search?: boolean }) {
  const trends = getTrends().slice(0, 4);
  const suggestions = getSuggestedUsers(viewer.id, 3);
  return (
    <aside className="right-rail">
      <div className="right-sticky">
        {search && <SearchBox />}
        <section className="rail-card">
          <h2>What’s happening</h2>
          {trends.map((trend) => <Link href={`/search?q=${encodeURIComponent(trend.name)}`} className="trend-row" key={trend.name}><span className="category">{trend.category}</span><strong>{trend.name}</strong><span className="count">{formatCount(trend.posts)} posts</span><MoreHorizontal className="more" size={19} /></Link>)}
          <Link href="/explore" className="show-more">Show more</Link>
        </section>
        <section className="rail-card">
          <h2>Who to follow</h2>
          {suggestions.map((user) => <div className="suggestion" key={user.id}><Link href={`/${user.username}`}><Avatar user={user} size={40} /></Link><Link href={`/${user.username}`} className="suggestion-copy"><strong>{user.name}{user.verified && <VerifiedBadge />}</strong><span>@{user.username}</span></Link><FollowButton viewerId={viewer.id} userId={user.id} compact /></div>)}
          <Link href="/explore?tab=people" className="show-more">Show more</Link>
        </section>
        <footer className="rail-footer"><Link href="/terms">Terms of Service</Link><Link href="/privacy">Privacy Policy</Link><Link href="/api-docs">API</Link><span>© 2026 Xitter</span></footer>
      </div>
    </aside>
  );
}
