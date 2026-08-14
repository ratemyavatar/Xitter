import Link from "next/link";
import { Settings } from "lucide-react";
import { getViewer } from "@/lib/auth";
import { getPosts } from "@/lib/db";
import { Landing } from "@/components/landing";
import { AppShell } from "@/components/app-shell";
import { Avatar } from "@/components/avatar";
import { XitterMark } from "@/components/logo";
import { PostComposer } from "@/components/post-composer";
import { Feed } from "@/components/feed";

export default async function Home({ searchParams }: { searchParams: Promise<{ feed?: string }> }) {
  const viewer = await getViewer();
  if (!viewer) return <Landing />;
  const { feed } = await searchParams;
  const following = feed === "following";
  const posts = getPosts({ viewerId: viewer.id, mode: following ? "following" : "for-you" });
  return <AppShell viewer={viewer}>
    <header className="home-header">
      <div className="mobile-home-title"><Link href={`/${viewer.username}`}><Avatar user={viewer} size={32}/></Link><XitterMark/><div className="spacer"/><Link className="icon-button" href="/settings"><Settings size={20}/></Link></div>
      <nav className="feed-tabs"><Link href="/" className={`feed-tab ${!following ? "active" : ""}`}>For you</Link><Link href="/?feed=following" className={`feed-tab ${following ? "active" : ""}`}>Following</Link></nav>
    </header>
    <div className="desktop-composer"><PostComposer viewer={viewer} /></div>
    <Feed posts={posts} viewerId={viewer.id} />
  </AppShell>;
}
