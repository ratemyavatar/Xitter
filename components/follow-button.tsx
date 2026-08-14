"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function FollowButton({ viewerId, userId, initialFollowing = false, compact = false }: { viewerId: string; userId: string; initialFollowing?: boolean; compact?: boolean }) {
  const [following, setFollowing] = useState(initialFollowing);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function toggle() {
    if (busy) return;
    setBusy(true);
    const next = !following;
    setFollowing(next);
    const response = await fetch(next ? `/api/2/users/${viewerId}/following` : `/api/2/users/${viewerId}/following/${userId}`, {
      method: next ? "POST" : "DELETE",
      headers: { "content-type": "application/json" },
      body: next ? JSON.stringify({ target_user_id: userId }) : undefined,
    });
    if (!response.ok) setFollowing(!next);
    else router.refresh();
    setBusy(false);
  }
  return <button type="button" className={`primary-button follow-button ${following ? "following" : ""}`} onClick={toggle} disabled={busy} aria-pressed={following}>{following ? (compact ? "Following" : "Following") : "Follow"}</button>;
}
