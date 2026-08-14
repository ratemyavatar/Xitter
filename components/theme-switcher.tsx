"use client";

import { useState } from "react";

export function ThemeSwitcher() {
  const [theme, setTheme] = useState("dark");
  function choose(next: string) {
    setTheme(next); document.documentElement.dataset.theme = next; localStorage.setItem("xitter-theme", next);
  }
  return <div className="theme-options"><button className={`theme-card ${theme === "dark" ? "active" : ""}`} onClick={() => choose("dark")}><strong>Lights out</strong><div style={{ height: 48, marginTop: 12, borderRadius: 8, background: "#000", color: "#fff", display: "grid", placeItems: "center" }}>Aa</div></button><button className={`theme-card ${theme === "light" ? "active" : ""}`} onClick={() => choose("light")}><strong>Default</strong><div style={{ height: 48, marginTop: 12, borderRadius: 8, background: "#fff", color: "#0f1419", display: "grid", placeItems: "center", border: "1px solid #cfd9de" }}>Aa</div></button></div>;
}
