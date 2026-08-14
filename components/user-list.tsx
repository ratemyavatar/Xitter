import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { VerifiedBadge } from "@/components/verified-badge";
import { FollowButton } from "@/components/follow-button";
import type { User } from "@/lib/types";

export function UserList({ users, viewerId }: { users: User[]; viewerId: string }) {
  if (!users.length) return <div className="empty-state"><h2>Nothing to see here — yet</h2><p>When there are people here, they’ll show up in this list.</p></div>;
  return <>{users.map((user) => <article className="suggestion" style={{ alignItems: "flex-start", paddingTop: 14, paddingBottom: 14 }} key={user.id}><Link href={`/${user.username}`}><Avatar user={user} size={40}/></Link><div className="suggestion-copy"><Link href={`/${user.username}`}><strong>{user.name}{user.verified && <VerifiedBadge/>}</strong><span>@{user.username}</span></Link><p style={{ margin: "5px 0 0", whiteSpace: "normal" }}>{user.bio}</p></div>{user.id !== viewerId && <FollowButton viewerId={viewerId} userId={user.id} initialFollowing={user.followedByViewer}/>}</article>)}</>;
}
