/* eslint-disable @next/next/no-img-element */
import type { User } from "@/lib/types";

export function Avatar({ user, size = 40 }: { user: Pick<User, "name" | "avatarUrl" | "avatarColor">; size?: number }) {
  const initials = user.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  return (
    <span className="avatar" style={{ width: size, height: size, backgroundColor: user.avatarColor, fontSize: Math.max(11, size * .34) }} aria-label={`${user.name}'s avatar`}>
      {user.avatarUrl ? <img src={user.avatarUrl} alt="" /> : initials}
    </span>
  );
}
