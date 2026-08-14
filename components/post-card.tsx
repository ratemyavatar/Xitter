/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart2, Bookmark, Heart, MessageCircle, MoreHorizontal, Repeat2, Share } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/avatar";
import { VerifiedBadge } from "@/components/verified-badge";
import { PostText } from "@/components/post-text";
import { formatCount, formatRelativeTime } from "@/lib/format";
import type { Post } from "@/lib/types";

type Action = "like" | "repost" | "bookmark";

export function PostCard({ post, viewerId, detail = false }: { post: Post; viewerId: string; detail?: boolean }) {
  const router = useRouter();
  const [state, setState] = useState({
    liked: post.viewer.liked,
    reposted: post.viewer.reposted,
    bookmarked: post.viewer.bookmarked,
    likes: post.metrics.likes,
    reposts: post.metrics.reposts,
  });

  async function act(event: React.MouseEvent, action: Action) {
    event.preventDefault(); event.stopPropagation();
    const activeKey = action === "like" ? "liked" : action === "repost" ? "reposted" : "bookmarked";
    const wasActive = state[activeKey];
    setState((current) => ({ ...current, [activeKey]: !wasActive, ...(action === "like" ? { likes: current.likes + (wasActive ? -1 : 1) } : {}), ...(action === "repost" ? { reposts: current.reposts + (wasActive ? -1 : 1) } : {}) }));
    const resource = action === "like" ? "likes" : action === "repost" ? "retweets" : "bookmarks";
    const response = await fetch(wasActive ? `/api/2/users/${viewerId}/${resource}/${post.id}` : `/api/2/users/${viewerId}/${resource}`, {
      method: wasActive ? "DELETE" : "POST",
      headers: { "content-type": "application/json" },
      body: wasActive ? undefined : JSON.stringify({ tweet_id: post.id }),
    });
    if (!response.ok) setState((current) => ({ ...current, [activeKey]: wasActive, ...(action === "like" ? { likes: current.likes + (wasActive ? 1 : -1) } : {}), ...(action === "repost" ? { reposts: current.reposts + (wasActive ? 1 : -1) } : {}) }));
  }

  async function share(event: React.MouseEvent) {
    event.preventDefault(); event.stopPropagation();
    const url = `${window.location.origin}/${post.author.username}/status/${post.id}`;
    if (navigator.share) await navigator.share({ title: `${post.author.name} on Xitter`, text: post.text, url }).catch(() => undefined);
    else await navigator.clipboard.writeText(url);
  }

  function open(event: React.MouseEvent) {
    if ((event.target as HTMLElement).closest("a,button")) return;
    router.push(`/${post.author.username}/status/${post.id}`);
  }

  const actions = (
    <div className="post-actions" aria-label="Post actions">
      <Link href={`/compose/post?reply=${post.id}`} className="action" aria-label={`${post.metrics.replies} replies`} onClick={(event) => event.stopPropagation()}><span className="action-icon"><MessageCircle size={18} /></span><span className="action-count">{post.metrics.replies ? formatCount(post.metrics.replies) : ""}</span></Link>
      <button className={`action repost ${state.reposted ? "active" : ""}`} onClick={(event) => act(event, "repost")} aria-label={state.reposted ? "Undo repost" : "Repost"}><span className="action-icon"><Repeat2 size={19} /></span><span className="action-count">{state.reposts ? formatCount(state.reposts) : ""}</span></button>
      <button className={`action like ${state.liked ? "active" : ""}`} onClick={(event) => act(event, "like")} aria-label={state.liked ? "Unlike" : "Like"}><span className="action-icon"><Heart size={18} fill={state.liked ? "currentColor" : "none"} /></span><span className="action-count">{state.likes ? formatCount(state.likes) : ""}</span></button>
      <span className="action" aria-label={`${post.metrics.views} views`}><span className="action-icon"><BarChart2 size={18} /></span><span className="action-count">{post.metrics.views ? formatCount(post.metrics.views) : ""}</span></span>
      <button className={`action bookmark ${state.bookmarked ? "active" : ""}`} onClick={(event) => act(event, "bookmark")} aria-label={state.bookmarked ? "Remove Bookmark" : "Bookmark"}><span className="action-icon"><Bookmark size={18} fill={state.bookmarked ? "currentColor" : "none"} /></span></button>
      <button className="action" onClick={share} aria-label="Share"><span className="action-icon"><Share size={18} /></span></button>
    </div>
  );

  if (detail) return (
    <article className="post-detail">
      <div className="post-detail-author"><Link href={`/${post.author.username}`}><Avatar user={post.author} size={40} /></Link><div><Link href={`/${post.author.username}`} className="post-name"><span>{post.author.name}</span>{post.author.verified && <VerifiedBadge />}</Link><div className="muted">@{post.author.username}</div></div><div className="spacer"/><button className="icon-button" aria-label="More"><MoreHorizontal size={20}/></button></div>
      {post.replyToUsername && <div className="replying-to">Replying to <Link href={`/${post.replyToUsername}`}>@{post.replyToUsername}</Link></div>}
      <div className="post-text"><PostText text={post.text} /></div>
      <Media post={post} />
      <Quoted post={post.quotedPost} />
      <div className="post-detail-time">{new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", month: "short", day: "numeric", year: "numeric" }).format(new Date(post.createdAt))} · <strong>{formatCount(post.metrics.views)}</strong> Views</div>
      <div className="post-detail-metrics"><span><strong>{formatCount(state.reposts)}</strong> Reposts</span><span><strong>{formatCount(state.likes)}</strong> Likes</span><span><strong>{formatCount(post.metrics.bookmarks)}</strong> Bookmarks</span></div>
      {actions}
    </article>
  );

  return (
    <article className="post-card" onClick={open}>
      <Link href={`/${post.author.username}`} onClick={(event) => event.stopPropagation()}><Avatar user={post.author} size={40} /></Link>
      <div className="post-content">
        <div className="post-meta"><Link href={`/${post.author.username}`} className="post-name" onClick={(event) => event.stopPropagation()}><span>{post.author.name}</span>{post.author.verified && <VerifiedBadge />}</Link><span className="post-handle">@{post.author.username}</span><span className="post-dot">·</span><Link href={`/${post.author.username}/status/${post.id}`} className="muted" title={new Date(post.createdAt).toLocaleString()}>{formatRelativeTime(post.createdAt)}</Link><button className="icon-button post-more" aria-label="More"><MoreHorizontal size={19} /></button></div>
        {post.replyToUsername && <div className="replying-to">Replying to <Link href={`/${post.replyToUsername}`}>@{post.replyToUsername}</Link></div>}
        <div className="post-text"><PostText text={post.text} /></div>
        <Media post={post} />
        <Quoted post={post.quotedPost} />
        {actions}
      </div>
    </article>
  );
}

function Media({ post }: { post: Post }) {
  if (!post.media.length) return null;
  return <div className={`post-media ${post.media.length === 1 ? "one" : ""}`}>{post.media.map((media, index) => <img key={`${media.url}-${index}`} src={media.url} alt={media.alt} />)}</div>;
}

function Quoted({ post }: { post: Post | null }) {
  if (!post) return null;
  return <div className="quoted-post"><div className="post-meta"><Avatar user={post.author} size={20} /><span className="post-name" style={{ marginLeft: 6 }}><span>{post.author.name}</span>{post.author.verified && <VerifiedBadge />}</span><span className="post-handle">@{post.author.username}</span><span className="post-dot">·</span><span>{formatRelativeTime(post.createdAt)}</span></div><div className="post-text"><PostText text={post.text} /></div></div>;
}
