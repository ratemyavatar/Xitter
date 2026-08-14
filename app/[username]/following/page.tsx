import Link from "next/link";
import { notFound } from "next/navigation";
import { requireViewer } from "@/components/require-viewer";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { UserList } from "@/components/user-list";
import { getRelatedUsers, getUserByUsername } from "@/lib/db";

export default async function FollowingPage({ params }: { params: Promise<{ username: string }> }) {
  const viewer = await requireViewer(); const { username } = await params; const user = getUserByUsername(username, viewer.id); if (!user) notFound();
  const users = getRelatedUsers(user.id, "following", viewer.id);
  return <AppShell viewer={viewer}><PageHeader title={user.name} subtitle={`@${user.username}`} back={`/${user.username}`}/><nav className="tabs"><Link className="tab active" href={`/${user.username}/following`}>Following</Link><Link className="tab" href={`/${user.username}/followers`}>Followers</Link></nav><UserList users={users} viewerId={viewer.id}/></AppShell>;
}
