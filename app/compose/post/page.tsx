import Link from "next/link";
import { X } from "lucide-react";
import { requireViewer } from "@/components/require-viewer";
import { PostComposer } from "@/components/post-composer";
import { getPostById } from "@/lib/db";

export default async function ComposePage({ searchParams }: { searchParams: Promise<{ reply?: string }> }) {
  const viewer = await requireViewer();
  const { reply } = await searchParams;
  const parent = reply ? getPostById(reply, viewer.id) : null;
  return <main className="modal-page"><section className="modal compose-modal"><header className="modal-header"><Link href={parent ? `/${parent.author.username}/status/${parent.id}` : "/"} className="icon-button"><X size={21}/></Link><div className="spacer"/>{parent && <button className="accent" style={{ background: "transparent", fontWeight: 700 }}>Drafts</button>}</header>{parent && <div style={{ padding: "0 16px 8px 66px", color: "var(--muted)" }}>Replying to <span className="accent">@{parent.author.username}</span></div>}<PostComposer viewer={viewer} replyToId={parent?.id} placeholder={parent ? "Post your reply" : undefined} modal autoFocus /></section></main>;
}
