"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Bookmark, Bot, CircleEllipsis, Home, Mail, MoreHorizontal, Search, SquarePen, Users, Zap } from "lucide-react";
import { XitterMark } from "@/components/logo";
import { Avatar } from "@/components/avatar";
import type { User } from "@/lib/types";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Search },
  { href: "/notifications", label: "Notifications", icon: Bell, badge: 2 },
  { href: "/messages", label: "Messages", icon: Mail },
  { href: "/grok", label: "Grok", icon: Bot },
  { href: "/i/bookmarks", label: "Bookmarks", icon: Bookmark },
  { href: "/communities", label: "Communities", icon: Users },
  { href: "/premium", label: "Premium", icon: Zap },
];

export function Sidebar({ viewer }: { viewer: User }) {
  const path = usePathname();
  return (
    <aside className="left-rail">
      <Link href="/" className="brand-link"><XitterMark /></Link>
      <nav className="nav-list" aria-label="Primary">
        {items.map(({ href, label, icon: Icon, badge }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return <Link key={href} href={href} className={`nav-item ${active ? "active" : ""}`}><span className="nav-icon-wrap"><Icon size={27} strokeWidth={active ? 2.7 : 2} />{badge && <span className="nav-badge">{badge}</span>}</span><span className="nav-label">{label}</span></Link>;
        })}
        <Link href="/settings" className={`nav-item ${path.startsWith("/settings") ? "active" : ""}`}><span className="nav-icon-wrap"><CircleEllipsis size={27} /></span><span className="nav-label">More</span></Link>
      </nav>
      <Link href="/compose/post" className="post-cta"><span className="post-cta-label">Post</span><SquarePen className="post-cta-icon" size={25} /></Link>
      <Link href={`/${viewer.username}`} className="sidebar-profile">
        <Avatar user={viewer} size={40} />
        <span className="sidebar-profile-copy"><strong>{viewer.name}</strong><span>@{viewer.username}</span></span>
        <MoreHorizontal size={20} />
      </Link>
    </aside>
  );
}
