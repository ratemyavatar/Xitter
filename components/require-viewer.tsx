import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";

export async function requireViewer() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  return viewer;
}
