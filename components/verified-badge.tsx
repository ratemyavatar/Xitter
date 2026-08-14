import { Check } from "lucide-react";

export function VerifiedBadge() {
  return (
    <span className="verified" aria-label="Verified account" title="Verified account">
      <svg viewBox="0 0 22 22" aria-hidden="true"><path fill="currentColor" d="M20.4 11c0 1.2-1.4 2.1-1.8 3.2-.4 1.1.2 2.6-.6 3.4-.8.8-2.3.2-3.4.6-1.1.4-2 1.8-3.2 1.8s-2.1-1.4-3.2-1.8c-1.1-.4-2.6.2-3.4-.6-.8-.8-.2-2.3-.6-3.4C3.8 13.1 2.4 12.2 2.4 11s1.4-2.1 1.8-3.2c.4-1.1-.2-2.6.6-3.4.8-.8 2.3-.2 3.4-.6C9.3 3.4 10.2 2 11.4 2s2.1 1.4 3.2 1.8c1.1.4 2.6-.2 3.4.6.8.8.2 2.3.6 3.4.4 1.1 1.8 2 1.8 3.2Z"/><Check x="6.6" y="6.7" width="9.5" height="9.5" strokeWidth="3" color="white" /></svg>
    </span>
  );
}
