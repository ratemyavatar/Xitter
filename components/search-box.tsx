"use client";

import { FormEvent, useState } from "react";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";

export function SearchBox({ initial = "", placeholder = "Search" }: { initial?: string; placeholder?: string }) {
  const [query, setQuery] = useState(initial);
  const router = useRouter();
  function submit(event: FormEvent) {
    event.preventDefault();
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  }
  return (
    <form className="search-box" role="search" onSubmit={submit}>
      <Search size={18} aria-hidden="true" />
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={placeholder} aria-label={placeholder} />
      {query && <button type="button" className="icon-button" style={{ width: 24, height: 24, background: "var(--accent)", color: "white" }} onClick={() => setQuery("")} aria-label="Clear search"><X size={14} /></button>}
    </form>
  );
}
