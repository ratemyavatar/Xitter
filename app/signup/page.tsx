import Link from "next/link";
import { X } from "lucide-react";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { XitterMark } from "@/components/logo";
import { AuthForm } from "@/components/auth-form";

export default async function SignupPage() {
  if (await getViewer()) redirect("/");
  return <main className="auth-page"><section className="auth-modal"><header className="auth-modal-header"><Link href="/" className="icon-button"><X size={20}/></Link><XitterMark/><span/></header><h1>Create your account</h1><AuthForm mode="signup"/></section></main>;
}
