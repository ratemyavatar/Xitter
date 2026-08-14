import Link from "next/link";

export default function NotFound() {
  return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 30, textAlign: "center" }}><div><h1>This page doesn’t exist</h1><p className="muted">Try searching for something else.</p><Link href="/" className="primary-button blue row" style={{ display: "inline-flex", marginTop: 16 }}>Go home</Link></div></main>;
}
