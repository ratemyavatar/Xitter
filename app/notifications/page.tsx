import Link from "next/link";
import { Heart, Settings, UserPlus, Repeat2, MessageCircle, AtSign } from "lucide-react";
import { requireViewer } from "@/components/require-viewer";
import { AppShell } from "@/components/app-shell";
import { Avatar } from "@/components/avatar";
import { getNotifications } from "@/lib/db";
import { formatRelativeTime } from "@/lib/format";

const icons = { like: Heart, repost: Repeat2, follow: UserPlus, reply: MessageCircle, mention: AtSign };
const colors = { like: "var(--like)", repost: "var(--repost)", follow: "var(--accent)", reply: "var(--accent)", mention: "var(--accent)" };
const labels = { like: "liked your post", repost: "reposted your post", follow: "followed you", reply: "replied to your post", mention: "mentioned you" };

export default async function NotificationsPage() {
  const viewer = await requireViewer();
  const notifications = getNotifications(viewer.id);
  return <AppShell viewer={viewer}>
    <header className="page-header"><div className="page-header-title"><h1>Notifications</h1></div><div className="spacer"/><Link className="icon-button" href="/settings"><Settings size={20}/></Link></header>
    <nav className="tabs"><Link href="/notifications" className="tab active">All</Link><Link href="/notifications?filter=verified" className="tab">Verified</Link><Link href="/notifications?filter=mentions" className="tab">Mentions</Link></nav>
    {notifications.map((notification) => { const Icon = icons[notification.type]; return <article className="notification-row" key={notification.id}><div className="notification-icon" style={{ color: colors[notification.type] }}><Icon size={28} fill={notification.type === "like" ? "currentColor" : "none"}/></div><div className="notification-body"><div className="row"><Link href={`/${notification.actor.username}`}><Avatar user={notification.actor} size={32}/></Link>{!notification.read && <span className="unread-dot"/>}</div><p><strong>{notification.actor.name}</strong> {labels[notification.type]} <span className="muted">· {formatRelativeTime(notification.createdAt)}</span></p>{notification.post && <Link href={`/${notification.post.author.username}/status/${notification.post.id}`} className="post-snippet">{notification.post.text}</Link>}</div></article>; })}
  </AppShell>;
}
