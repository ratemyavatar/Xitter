import { PostCard } from "@/components/post-card";
import type { Post } from "@/lib/types";

export function Feed({ posts, viewerId, emptyTitle = "Welcome to your timeline!", emptyText = "When you follow people, you’ll see their posts here." }: { posts: Post[]; viewerId: string; emptyTitle?: string; emptyText?: string }) {
  if (!posts.length) return <div className="empty-state"><h2>{emptyTitle}</h2><p>{emptyText}</p></div>;
  return <>{posts.map((post) => <PostCard key={post.id} post={post} viewerId={viewerId} />)}</>;
}
