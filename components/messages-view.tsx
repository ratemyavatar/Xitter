"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ArrowLeft, Image as ImageIcon, Info, Search, Send, Smile } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { VerifiedBadge } from "@/components/verified-badge";
import { formatRelativeTime } from "@/lib/format";
import type { ChatMessage, ConversationPreview } from "@/lib/db";

export function MessagesView({ conversations, selectedId, initialMessages }: { conversations: ConversationPreview[]; selectedId?: string; initialMessages: ChatMessage[] }) {
  const selected = conversations.find((item) => item.id === selectedId);
  const [messages, setMessages] = useState(initialMessages);
  const [text, setText] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim() || !selected) return;
    const value = text.trim(); setText("");
    const response = await fetch(`/api/messages/${selected.id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: value }) });
    if (response.ok) { const payload = await response.json(); setMessages((current) => [...current, payload.data]); }
    else setText(value);
  }
  return <div className={`messages-layout ${selected ? "chat-open" : ""}`}>
    <section className="conversation-list">
      <header className="page-header"><div className="page-header-title"><h1>Messages</h1></div><div className="spacer"/><button className="icon-button"><Search size={20}/></button></header>
      {conversations.map((conversation) => <Link href={`/messages?conversation=${conversation.id}`} className={`conversation-row ${conversation.id === selectedId ? "active" : ""}`} key={conversation.id}><Avatar user={conversation.user} size={48}/><span className="conversation-copy"><div><strong>{conversation.user.name}</strong>{conversation.user.verified && <VerifiedBadge/>}<span className="muted">&nbsp;@{conversation.user.username} · {formatRelativeTime(conversation.lastMessageAt)}</span></div><p>{conversation.lastMessage}</p></span>{conversation.unread && <span className="unread-dot"/>}</Link>)}
      {!conversations.length && <div className="empty-state"><h2>Welcome to your inbox!</h2><p>Drop a line, share posts and more with private conversations.</p></div>}
    </section>
    <section className="chat">
      {selected ? <><header className="chat-header"><Link href="/messages" className="icon-button"><ArrowLeft size={20}/></Link><Avatar user={selected.user} size={32}/><strong>{selected.user.name}</strong>{selected.user.verified && <VerifiedBadge/>}<div className="spacer"/><button className="icon-button"><Info size={20}/></button></header><Link href={`/${selected.user.username}`} className="chat-profile"><span style={{ display: "inline-grid" }}><Avatar user={selected.user} size={64}/></span><strong>{selected.user.name}</strong><span>@{selected.user.username}</span><p>{selected.user.bio}</p></Link><div className="chat-messages">{messages.map((message) => <div key={message.id}><div className={`message ${message.mine ? "mine" : ""}`}>{message.text}</div><div className={`message-time ${message.mine ? "mine" : ""}`}>{formatRelativeTime(message.createdAt)}</div></div>)}</div><form className="message-compose" onSubmit={submit}><button type="button" className="composer-tool"><ImageIcon size={19}/></button><button type="button" className="composer-tool"><Smile size={19}/></button><input value={text} onChange={(event) => setText(event.target.value)} placeholder="Start a new message" aria-label="Message"/><button className="composer-tool" disabled={!text.trim()}><Send size={19} fill={text.trim() ? "currentColor" : "none"}/></button></form></> : <div className="empty-state" style={{ margin: "auto 0" }}><h2>Select a message</h2><p>Choose from your existing conversations or start a new one.</p><button className="primary-button blue" style={{ marginTop: 20 }}>New message</button></div>}
    </section>
  </div>;
}
