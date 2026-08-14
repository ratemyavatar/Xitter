import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function PageHeader({ title, subtitle, back, children }: { title: string; subtitle?: string; back?: string; children?: React.ReactNode }) {
  return (
    <header className="page-header">
      {back && <Link href={back} className="icon-button" aria-label="Back"><ArrowLeft size={20} /></Link>}
      <div className="page-header-title"><h1>{title}</h1>{subtitle && <span>{subtitle}</span>}</div>
      <div className="spacer" />
      {children}
    </header>
  );
}
