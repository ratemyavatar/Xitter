import { MoreHorizontal } from "lucide-react";
import { requireViewer } from "@/components/require-viewer";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { Feed } from "@/components/feed";
import { getPosts } from "@/lib/db";

export default async function BookmarksPage() {
  const viewer = await requireViewer();
  const posts = getPosts({ mode: "bookmarks", viewerId: viewer.id });
  return <AppShell viewer={viewer}><PageHeader title="Bookmarks" subtitle={`@${viewer.username}`}><button className="icon-button"><MoreHorizontal size={20}/></button></PageHeader><Feed posts={posts} viewerId={viewer.id} emptyTitle="Save posts for later" emptyText="Bookmark posts to easily find them again in the future."/></AppShell>;
}
