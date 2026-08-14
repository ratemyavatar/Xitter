import Link from "next/link";
import { CalendarDays, Link as LinkIcon, MapPin, MoreHorizontal, Search } from "lucide-react";
import { notFound } from "next/navigation";
import { requireViewer } from "@/components/require-viewer";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { Avatar } from "@/components/avatar";
import { VerifiedBadge } from "@/components/verified-badge";
import { FollowButton } from "@/components/follow-button";
import { Feed } from "@/components/feed";
import { getPosts, getUserByUsername } from "@/lib/db";
import { formatCount } from "@/lib/format";

export default async function ProfilePage({ params, searchParams }: { params: Promise<{ username: string }>; searchParams: Promise<{ tab?: string }> }) {
  const viewer = await requireViewer();
  const { username } = await params;
  const { tab = "posts" } = await searchParams;
  const user = getUserByUsername(username, viewer.id);
  if (!user) notFound();
  const mode = tab === "replies" ? "replies" : tab === "media" ? "media" : tab === "likes" ? "likes" : "profile";
  const posts = getPosts({ mode, username: user.username, viewerId: viewer.id });
  const joined = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(new Date(user.joinedAt));
  const base = `/${user.username}`;
  return <AppShell viewer={viewer}>
    <PageHeader title={user.name} subtitle={`${formatCount(user.postsCount)} posts`} back="/"/>
    <div className="profile-banner" style={user.bannerUrl ? { backgroundImage: `url(${user.bannerUrl})` } : undefined}/>
    <section className="profile-main">
      <div className="profile-avatar-wrap"><Avatar user={user} size={134}/></div>
      <div className="profile-actions"><button className="icon-button" style={{ border: "1px solid var(--border)" }}><MoreHorizontal size={20}/></button><button className="icon-button" style={{ border: "1px solid var(--border)" }}><Search size={19}/></button>{user.id === viewer.id ? <Link href="/settings" className="secondary-button row">Edit profile</Link> : <FollowButton viewerId={viewer.id} userId={user.id} initialFollowing={user.followedByViewer}/>}</div>
      <div className="profile-name">{user.name}{user.verified && <VerifiedBadge/>}</div><div className="profile-username">@{user.username}</div>
      <div className="profile-bio">{user.bio}</div>
      <div className="profile-facts">{user.location && <span className="profile-fact"><MapPin size={17}/>{user.location}</span>}{user.website && <a className="profile-fact accent" href={`https://${user.website.replace(/^https?:\/\//, "")}`} target="_blank" rel="noreferrer"><LinkIcon size={17}/>{user.website}</a>}<span className="profile-fact"><CalendarDays size={17}/>Joined {joined}</span></div>
      <div className="profile-stats"><Link href={`${base}/following`}><strong>{formatCount(user.followingCount)}</strong> Following</Link><Link href={`${base}/followers`}><strong>{formatCount(user.followersCount)}</strong> Followers</Link></div>
    </section>
    <nav className="tabs"><Link className={`tab ${tab === "posts" ? "active" : ""}`} href={base}>Posts</Link><Link className={`tab ${tab === "replies" ? "active" : ""}`} href={`${base}?tab=replies`}>Replies</Link><Link className="tab" href={`${base}?tab=highlights`}>Highlights</Link><Link className={`tab ${tab === "media" ? "active" : ""}`} href={`${base}?tab=media`}>Media</Link><Link className={`tab ${tab === "likes" ? "active" : ""}`} href={`${base}?tab=likes`}>Likes</Link></nav>
    <Feed posts={posts} viewerId={viewer.id} emptyTitle="No posts yet" emptyText={`When @${user.username} posts, they’ll show up here.`}/>
  </AppShell>;
}
