"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Home, Mail, Search, Users } from "lucide-react";

const links = [{ href: "/", icon: Home, label: "Home" }, { href: "/explore", icon: Search, label: "Explore" }, { href: "/communities", icon: Users, label: "Communities" }, { href: "/notifications", icon: Bell, label: "Notifications" }, { href: "/messages", icon: Mail, label: "Messages" }];

export function MobileNav() {
  const path = usePathname();
  return <nav className="mobile-nav" aria-label="Mobile navigation">{links.map(({ href, icon: Icon, label }) => <Link href={href} key={href} aria-label={label}><Icon size={25} strokeWidth={(href === "/" ? path === "/" : path.startsWith(href)) ? 2.8 : 2} /></Link>)}</nav>;
}
