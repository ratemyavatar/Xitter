import Link from "next/link";
import { SquarePen } from "lucide-react";
import { Sidebar } from "@/components/sidebar";
import { RightRail } from "@/components/right-rail";
import { MobileNav } from "@/components/mobile-nav";
import type { User } from "@/lib/types";

export function AppShell({ viewer, children, rightRail = true }: { viewer: User; children: React.ReactNode; rightRail?: boolean }) {
  return (
    <div className={`app-shell ${rightRail ? "" : "no-right"}`}>
      <Sidebar viewer={viewer} />
      <main className="main-column">{children}</main>
      {rightRail && <RightRail viewer={viewer} />}
      <MobileNav />
      <Link href="/compose/post" className="floating-post" aria-label="Compose Post"><SquarePen size={25} /></Link>
    </div>
  );
}
