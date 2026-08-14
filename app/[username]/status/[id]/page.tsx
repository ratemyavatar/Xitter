import { notFound } from "next/navigation";
import { requireViewer } from "@/components/require-viewer";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { PostCard } from "@/components/post-card";
import { PostComposer } from "@/components/post-composer";
import { Feed } from "@/components/feed";
import { getPostById, getPosts } from "@/lib/db";

export default async function PostPage({ params }: { params: Promise<{ username: string; id: string }> }) {
  const viewer = await requireViewer();
  const { id, username } = await params;
  const post = getPostById(id, viewer.id);
  if (!post || post.author.username.toLowerCase() !== username.toLowerCase()) notFound();
  const replies = getPosts({ parentId: post.id, viewerId: viewer.id });
  return <AppShell viewer={viewer}><PageHeader title="Post" back="/"/><PostCard post={post} viewerId={viewer.id} detail/><PostComposer viewer={viewer} replyToId={post.id} placeholder="Post your reply"/><Feed posts={replies} viewerId={viewer.id} emptyTitle="" emptyText=""/></AppShell>;
}
