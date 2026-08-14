"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Globe2, Image as ImageIcon, ListFilter, MapPin, Smile, WandSparkles } from "lucide-react";
import { Avatar } from "@/components/avatar";
import type { User } from "@/lib/types";

export function PostComposer({ viewer, replyToId, placeholder = "What is happening?!", modal = false, autoFocus = false }: { viewer: User; replyToId?: string; placeholder?: string; modal?: boolean; autoFocus?: boolean }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const textarea = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();
  const remaining = 280 - text.length;
  function resize() {
    if (!textarea.current) return;
    textarea.current.style.height = "auto";
    textarea.current.style.height = `${Math.min(textarea.current.scrollHeight, 280)}px`;
  }
  async function submit() {
    if (!text.trim() || text.length > 280 || busy) return;
    setBusy(true); setError("");
    const response = await fetch("/api/2/tweets", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: text.trim(), ...(replyToId ? { reply: { in_reply_to_tweet_id: replyToId } } : {}) }) });
    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      setError(payload?.errors?.[0]?.detail ?? "Your Post could not be sent.");
      setBusy(false); return;
    }
    setText(""); setBusy(false);
    if (modal) router.push(replyToId ? `/` : "/");
    router.refresh();
  }
  return (
    <div className="composer">
      <Avatar user={viewer} size={40} />
      <div className="composer-body">
        <textarea ref={textarea} value={text} autoFocus={autoFocus} onChange={(event) => { setText(event.target.value); requestAnimationFrame(resize); }} placeholder={placeholder} aria-label="Post text" />
        <button className="reply-permission" type="button"><Globe2 size={14} /> Everyone can reply</button>
        <div className="composer-divider" />
        {error && <div className="composer-error">{error}</div>}
        <div className="composer-footer">
          <div className="composer-tools">
            <button className="composer-tool" type="button" title="Media uploads are next on the roadmap" aria-label="Add photos or video"><ImageIcon size={19} /></button>
            <button className="composer-tool" type="button" title="Add a GIF" aria-label="Add a GIF"><span style={{ border: "1px solid currentColor", borderRadius: 3, fontSize: 9, fontWeight: 800, padding: "1px 2px" }}>GIF</span></button>
            <button className="composer-tool" type="button" title="Add poll" aria-label="Add poll"><ListFilter size={19} /></button>
            <button className="composer-tool" type="button" title="Add emoji" aria-label="Add emoji"><Smile size={19} /></button>
            <button className="composer-tool" type="button" title="Schedule Post" aria-label="Schedule Post"><CalendarClock size={19} /></button>
            <button className="composer-tool" type="button" title="Add location" aria-label="Add location"><MapPin size={19} /></button>
            <button className="composer-tool" type="button" title="Enhance with Grok" aria-label="Enhance with Grok"><WandSparkles size={19} /></button>
          </div>
          <div className="spacer" />
          {text.length > 0 && <div className="character-count" style={remaining < 0 ? { borderColor: "var(--danger)", color: "var(--danger)" } : undefined}>{remaining <= 20 ? remaining : ""}</div>}
          <button className="primary-button" type="button" onClick={submit} disabled={!text.trim() || remaining < 0 || busy}>{busy ? "Posting…" : replyToId ? "Reply" : "Post"}</button>
        </div>
      </div>
    </div>
  );
}
