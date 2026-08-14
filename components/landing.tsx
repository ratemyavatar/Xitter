import Link from "next/link";
import { XitterMark } from "@/components/logo";
import { DemoButton } from "@/components/demo-button";

export function Landing() {
  return <main className="landing">
    <section className="landing-art"><XitterMark /></section>
    <section className="landing-panel">
      <XitterMark />
      <h1>Happening now</h1>
      <h2>Join today.</h2>
      <div className="auth-actions">
        <DemoButton />
        <div className="auth-separator">or</div>
        <Link className="auth-pill" href="/signup">Create account</Link>
        <p className="terms">By signing up, you agree to the <Link href="/terms">Terms of Service</Link> and <Link href="/privacy">Privacy Policy</Link>, including Cookie Use.</p>
        <div className="landing-login"><strong>Already have an account?</strong><Link className="auth-pill outline" href="/login">Sign in</Link></div>
      </div>
    </section>
    <footer className="landing-footer">About · Download the Xitter app · Help Center · Terms of Service · Privacy Policy · Accessibility · © 2026 Xitter</footer>
  </main>;
}
