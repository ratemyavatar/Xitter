import { requireViewer } from "@/components/require-viewer";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";

const endpoints = [
  ["GET", "/api/2/users/me", "Authenticated user"], ["GET", "/api/2/users/by/username/:username", "Look up a user"], ["GET", "/api/2/tweets?ids=…", "Look up Posts"], ["POST", "/api/2/tweets", "Create a Post, reply, or quote"], ["GET", "/api/2/tweets/:id", "Get one Post"], ["DELETE", "/api/2/tweets/:id", "Delete your Post"], ["GET", "/api/2/tweets/search/recent?query=…", "Search recent Posts"], ["GET", "/api/2/users/:id/tweets", "User Post timeline"], ["GET", "/api/2/users/:id/timelines/reverse_chronological", "Following timeline"], ["POST", "/api/2/users/:id/likes", "Like a Post"], ["DELETE", "/api/2/users/:id/likes/:postId", "Unlike a Post"], ["POST", "/api/2/users/:id/retweets", "Repost"], ["GET", "/api/2/users/:id/bookmarks", "Private bookmarks"], ["POST", "/api/2/users/:id/following", "Follow a user"],
];

export default async function ApiDocsPage() {
  const viewer = await requireViewer();
  return <AppShell viewer={viewer}><PageHeader title="Xitter API" back="/"/><article className="api-docs"><h1>API v2</h1><p className="muted">A locally hosted, X API v2-shaped interface. Responses use <code>data</code>, <code>includes</code>, <code>meta</code>, public metrics, referenced Posts, and string IDs.</p><h2>Endpoints</h2>{endpoints.map(([method,path,description]) => <div className="endpoint" key={`${method}${path}`}><span className={`method ${method.toLowerCase()}`}>{method}</span><div><code>{path}</code><div className="muted" style={{ marginTop: 5 }}>{description}</div></div></div>)}<h2>Create a Post</h2><pre style={{ overflowX: "auto", padding: 16, borderRadius: 12, background: "var(--surface)" }}>{`curl -X POST http://localhost:3000/api/2/tweets \\\n  -H 'Content-Type: application/json' \\\n  -b 'xitter_session=…' \\\n  -d '{"text":"Hello from the Xitter API"}'`}</pre><p className="muted">Browser sessions authenticate first-party requests. Generate a personal Bearer token in Settings for scripts and external clients. OAuth 2.0 application authorization is a later milestone.</p></article></AppShell>;
}
