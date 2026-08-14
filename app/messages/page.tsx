import { requireViewer } from "@/components/require-viewer";
import { AppShell } from "@/components/app-shell";
import { MessagesView } from "@/components/messages-view";
import { getConversations, getMessages } from "@/lib/db";

export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ conversation?: string }> }) {
  const viewer = await requireViewer();
  const { conversation } = await searchParams;
  const conversations = getConversations(viewer.id);
  const selectedId = conversation;
  const messages = selectedId ? getMessages(selectedId, viewer.id) : [];
  return <AppShell viewer={viewer} rightRail={false}><MessagesView conversations={conversations} selectedId={selectedId} initialMessages={messages}/></AppShell>;
}
