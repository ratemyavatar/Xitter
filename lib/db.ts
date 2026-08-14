import Database from "better-sqlite3";
import { hashSync } from "@node-rs/argon2";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createHash, randomBytes, randomInt } from "node:crypto";
import type { Media, Notification, Post, Trend, User } from "@/lib/types";

type DbUserRow = {
  id: string;
  name: string;
  username: string;
  email: string;
  password_hash: string;
  bio: string;
  location: string;
  website: string;
  avatar_url: string | null;
  avatar_color: string;
  banner_url: string | null;
  verified: number;
  created_at: string;
};

type DbPostRow = {
  id: string;
  author_id: string;
  text: string;
  reply_to_id: string | null;
  quote_id: string | null;
  conversation_id: string;
  media_json: string;
  view_count: number;
  created_at: string;
};

const databasePath = resolve(/*turbopackIgnore: true*/ process.env.DATABASE_PATH ?? "./data/xitter.db");
mkdirSync(dirname(databasePath), { recursive: true });

const globalForDb = globalThis as unknown as { xitterDb?: Database.Database };
export const db = globalForDb.xitterDb ?? new Database(databasePath);
if (process.env.NODE_ENV !== "production") globalForDb.xitterDb = db;

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.pragma("busy_timeout = 5000");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE COLLATE NOCASE,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    bio TEXT NOT NULL DEFAULT '',
    location TEXT NOT NULL DEFAULT '',
    website TEXT NOT NULL DEFAULT '',
    avatar_url TEXT,
    avatar_color TEXT NOT NULL DEFAULT '#536471',
    banner_url TEXT,
    verified INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    reply_to_id TEXT REFERENCES posts(id) ON DELETE SET NULL,
    quote_id TEXT REFERENCES posts(id) ON DELETE SET NULL,
    conversation_id TEXT NOT NULL,
    media_json TEXT NOT NULL DEFAULT '[]',
    view_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS follows (
    follower_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    followed_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    PRIMARY KEY (follower_id, followed_id),
    CHECK (follower_id <> followed_id)
  );

  CREATE TABLE IF NOT EXISTS likes (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    PRIMARY KEY (user_id, post_id)
  );

  CREATE TABLE IF NOT EXISTS reposts (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    PRIMARY KEY (user_id, post_id)
  );

  CREATE TABLE IF NOT EXISTS bookmarks (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    PRIMARY KEY (user_id, post_id)
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    actor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    post_id TEXT REFERENCES posts(id) ON DELETE CASCADE,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS conversations (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS conversation_members (
    conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    last_read_at TEXT,
    PRIMARY KEY (conversation_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS api_tokens (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    prefix TEXT NOT NULL,
    last_used_at TEXT,
    expires_at TEXT,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_posts_created ON posts(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_posts_author ON posts(author_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_posts_conversation ON posts(conversation_id, created_at);
  CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, created_at);
`);

function isoAgo({ minutes = 0, hours = 0, days = 0 }: { minutes?: number; hours?: number; days?: number }) {
  return new Date(Date.now() - minutes * 60_000 - hours * 3_600_000 - days * 86_400_000).toISOString();
}

function seed() {
  const count = (db.prepare("SELECT COUNT(*) AS count FROM users").get() as { count: number }).count;
  if (count > 0) return;

  const password = hashSync("demo1234", { memoryCost: 19456, timeCost: 2, outputLen: 32, parallelism: 1 });
  const users: DbUserRow[] = [
    { id: "100000001", name: "Alex Morgan", username: "alexmorgan", email: "demo@xitter.local", password_hash: password, bio: "Building useful things on the internet. Product, design, and a little bit of code.", location: "Detroit, MI", website: "xitter.local", avatar_url: null, avatar_color: "#7856ff", banner_url: "/media/banner-grid.svg", verified: 1, created_at: "2021-03-18T14:22:00.000Z" },
    { id: "100000002", name: "Xitter", username: "xitter", email: "hello@xitter.local", password_hash: password, bio: "What’s happening?! The open social space built for your people.", location: "Internet", website: "xitter.local/about", avatar_url: null, avatar_color: "#0f9bf0", banner_url: "/media/banner-blue.svg", verified: 1, created_at: "2024-08-01T09:00:00.000Z" },
    { id: "100000003", name: "Maya Chen", username: "mayac", email: "maya@xitter.local", password_hash: password, bio: "Photographer, weekend hiker, unreasonable optimist.", location: "Toronto", website: "mayachen.photo", avatar_url: null, avatar_color: "#f91880", banner_url: "/media/banner-sunset.svg", verified: 1, created_at: "2020-11-09T08:13:00.000Z" },
    { id: "100000004", name: "Jordan Lee", username: "jordanbuilds", email: "jordan@xitter.local", password_hash: password, bio: "Indie developer. Shipping small experiments every week.", location: "Chicago, IL", website: "jordanbuilds.dev", avatar_url: null, avatar_color: "#00ba7c", banner_url: null, verified: 0, created_at: "2022-06-12T18:00:00.000Z" },
    { id: "100000005", name: "The Daily Signal", username: "dailysignal", email: "news@xitter.local", password_hash: password, bio: "Fast updates on technology, culture, science, and the world around us.", location: "United States", website: "example.com", avatar_url: null, avatar_color: "#ff7a00", banner_url: "/media/banner-news.svg", verified: 1, created_at: "2018-02-21T12:00:00.000Z" },
    { id: "100000006", name: "Sam Rivera", username: "samrivera", email: "sam@xitter.local", password_hash: password, bio: "Coffee, cities, and interfaces that feel obvious.", location: "Brooklyn, NY", website: "", avatar_url: null, avatar_color: "#8b5cf6", banner_url: null, verified: 0, created_at: "2023-01-28T16:30:00.000Z" },
  ];

  const insertUser = db.prepare(`INSERT INTO users (id,name,username,email,password_hash,bio,location,website,avatar_url,avatar_color,banner_url,verified,created_at)
    VALUES (@id,@name,@username,@email,@password_hash,@bio,@location,@website,@avatar_url,@avatar_color,@banner_url,@verified,@created_at)`);
  users.forEach((user) => insertUser.run(user));

  const posts: DbPostRow[] = [
    { id: "189100000000000001", author_id: "100000002", text: "Welcome to Xitter. Your timeline, your community, your data. ✨\n\nThis preview is running on the same API available to every client.", reply_to_id: null, quote_id: null, conversation_id: "189100000000000001", media_json: "[]", view_count: 18600, created_at: isoAgo({ minutes: 18 }) },
    { id: "189100000000000002", author_id: "100000003", text: "Caught the last light over the water. Some evenings ask you to stop scrolling for a second.", reply_to_id: null, quote_id: null, conversation_id: "189100000000000002", media_json: JSON.stringify([{ type: "photo", url: "/media/lake-evening.svg", alt: "A warm sunset reflected over a quiet lake" }]), view_count: 348000, created_at: isoAgo({ hours: 1 }) },
    { id: "189100000000000003", author_id: "100000004", text: "Tiny product lesson: if the empty state needs a paragraph to explain it, the interface probably isn’t finished yet.", reply_to_id: null, quote_id: null, conversation_id: "189100000000000003", media_json: "[]", view_count: 52900, created_at: isoAgo({ hours: 2 }) },
    { id: "189100000000000004", author_id: "100000005", text: "Aurora activity may be visible farther south than usual tonight. Look north after local midnight and find the darkest sky you can.", reply_to_id: null, quote_id: null, conversation_id: "189100000000000004", media_json: JSON.stringify([{ type: "photo", url: "/media/aurora.svg", alt: "Green aurora lights across a dark night sky" }]), view_count: 1200000, created_at: isoAgo({ hours: 3 }) },
    { id: "189100000000000005", author_id: "100000006", text: "The best coffee shop feature is still: enough outlets.", reply_to_id: null, quote_id: null, conversation_id: "189100000000000005", media_json: "[]", view_count: 9400, created_at: isoAgo({ hours: 4 }) },
    { id: "189100000000000006", author_id: "100000001", text: "Spent the morning turning a rough idea into a real prototype. There’s a special kind of momentum that only shows up after you press publish.", reply_to_id: null, quote_id: null, conversation_id: "189100000000000006", media_json: JSON.stringify([{ type: "photo", url: "/media/workspace.svg", alt: "A bright desk with a laptop, notebook, and coffee" }]), view_count: 27100, created_at: isoAgo({ hours: 7 }) },
    { id: "189100000000000007", author_id: "100000003", text: "Exactly this. Quiet progress compounds.", reply_to_id: "189100000000000006", quote_id: null, conversation_id: "189100000000000006", media_json: "[]", view_count: 2600, created_at: isoAgo({ hours: 6 }) },
    { id: "189100000000000008", author_id: "100000004", text: "This is worth keeping close.", reply_to_id: null, quote_id: "189100000000000003", conversation_id: "189100000000000008", media_json: "[]", view_count: 7800, created_at: isoAgo({ hours: 8 }) },
    { id: "189100000000000009", author_id: "100000005", text: "Detroit’s riverfront expansion opens its newest section this weekend, adding more than two miles of connected path and public space.", reply_to_id: null, quote_id: null, conversation_id: "189100000000000009", media_json: JSON.stringify([{ type: "photo", url: "/media/detroit.svg", alt: "Stylized Detroit skyline along the river" }]), view_count: 89000, created_at: isoAgo({ days: 1 }) },
  ];
  const insertPost = db.prepare(`INSERT INTO posts (id,author_id,text,reply_to_id,quote_id,conversation_id,media_json,view_count,created_at)
    VALUES (@id,@author_id,@text,@reply_to_id,@quote_id,@conversation_id,@media_json,@view_count,@created_at)`);
  posts.forEach((post) => insertPost.run(post));

  const now = new Date().toISOString();
  const insertFollow = db.prepare("INSERT INTO follows (follower_id,followed_id,created_at) VALUES (?,?,?)");
  [["100000001","100000002"],["100000001","100000003"],["100000001","100000004"],["100000001","100000005"],["100000003","100000001"],["100000004","100000001"],["100000002","100000001"],["100000006","100000001"]].forEach(([a,b]) => insertFollow.run(a,b,now));

  const insertLike = db.prepare("INSERT INTO likes (user_id,post_id,created_at) VALUES (?,?,?)");
  [["100000001","189100000000000002"],["100000001","189100000000000003"],["100000003","189100000000000006"],["100000004","189100000000000006"],["100000006","189100000000000006"],["100000002","189100000000000006"]].forEach(([a,b], index) => insertLike.run(a,b,isoAgo({ minutes: 30 + index })));
  db.prepare("INSERT INTO bookmarks (user_id,post_id,created_at) VALUES (?,?,?)").run("100000001", "189100000000000003", now);
  db.prepare("INSERT INTO reposts (user_id,post_id,created_at) VALUES (?,?,?)").run("100000001", "189100000000000004", now);

  const insertNotification = db.prepare("INSERT INTO notifications (id,user_id,actor_id,type,post_id,is_read,created_at) VALUES (?,?,?,?,?,?,?)");
  insertNotification.run("n1", "100000001", "100000003", "like", "189100000000000006", 0, isoAgo({ minutes: 22 }));
  insertNotification.run("n2", "100000001", "100000004", "repost", "189100000000000006", 0, isoAgo({ hours: 1 }));
  insertNotification.run("n3", "100000001", "100000006", "follow", null, 1, isoAgo({ hours: 5 }));
  insertNotification.run("n4", "100000001", "100000003", "reply", "189100000000000007", 1, isoAgo({ hours: 6 }));

  db.prepare("INSERT INTO conversations (id,created_at) VALUES (?,?)").run("c1", isoAgo({ days: 4 }));
  db.prepare("INSERT INTO conversation_members (conversation_id,user_id,last_read_at) VALUES (?,?,?)").run("c1", "100000001", isoAgo({ hours: 1 }));
  db.prepare("INSERT INTO conversation_members (conversation_id,user_id,last_read_at) VALUES (?,?,?)").run("c1", "100000003", isoAgo({ hours: 1 }));
  const insertMessage = db.prepare("INSERT INTO messages (id,conversation_id,sender_id,text,created_at) VALUES (?,?,?,?,?)");
  insertMessage.run("m1", "c1", "100000003", "Hey! The new build looks really polished.", isoAgo({ hours: 2 }));
  insertMessage.run("m2", "c1", "100000001", "Thank you! I finally got the timeline interactions feeling right.", isoAgo({ hours: 1, minutes: 54 }));
  insertMessage.run("m3", "c1", "100000003", "It shows — especially on mobile 🙌", isoAgo({ hours: 1, minutes: 50 }));
}

seed();

export function newId(): string {
  return (BigInt(Date.now()) * BigInt(1_000_000) + BigInt(randomInt(100_000, 999_999))).toString();
}

function scalarCount(sql: string, ...params: unknown[]): number {
  return (db.prepare(sql).get(...params) as { count: number }).count;
}

function mapUser(row: DbUserRow, viewerId?: string): User {
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    bio: row.bio,
    location: row.location,
    website: row.website,
    avatarUrl: row.avatar_url,
    avatarColor: row.avatar_color,
    bannerUrl: row.banner_url,
    verified: Boolean(row.verified),
    joinedAt: row.created_at,
    followersCount: scalarCount("SELECT COUNT(*) AS count FROM follows WHERE followed_id = ?", row.id),
    followingCount: scalarCount("SELECT COUNT(*) AS count FROM follows WHERE follower_id = ?", row.id),
    postsCount: scalarCount("SELECT COUNT(*) AS count FROM posts WHERE author_id = ?", row.id),
    followedByViewer: viewerId ? Boolean(db.prepare("SELECT 1 FROM follows WHERE follower_id = ? AND followed_id = ?").get(viewerId, row.id)) : false,
  };
}

export function getUserById(id: string, viewerId?: string): User | null {
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as DbUserRow | undefined;
  return row ? mapUser(row, viewerId) : null;
}

export function getUserByUsername(username: string, viewerId?: string): User | null {
  const row = db.prepare("SELECT * FROM users WHERE username = ? COLLATE NOCASE").get(username) as DbUserRow | undefined;
  return row ? mapUser(row, viewerId) : null;
}

export function getUserAuth(identifier: string): DbUserRow | null {
  return (db.prepare("SELECT * FROM users WHERE email = ? COLLATE NOCASE OR username = ? COLLATE NOCASE").get(identifier, identifier) as DbUserRow | undefined) ?? null;
}

export function createUser(input: { name: string; username: string; email: string; passwordHash: string }): User {
  const id = newId();
  db.prepare(`INSERT INTO users (id,name,username,email,password_hash,bio,location,website,avatar_color,verified,created_at)
    VALUES (?,?,?,?,?,'','','',?,0,?)`).run(id, input.name, input.username, input.email, input.passwordHash, ["#1d9bf0", "#7856ff", "#f91880", "#00ba7c"][randomInt(0, 4)], new Date().toISOString());
  return getUserById(id, id)!;
}

export function usernameOrEmailExists(username: string, email: string): boolean {
  return Boolean(db.prepare("SELECT 1 FROM users WHERE username = ? COLLATE NOCASE OR email = ? COLLATE NOCASE").get(username, email));
}

function parseMedia(value: string): Media[] {
  try { return JSON.parse(value) as Media[]; } catch { return []; }
}

export function getPostById(id: string, viewerId?: string, depth = 0): Post | null {
  const row = db.prepare("SELECT * FROM posts WHERE id = ?").get(id) as DbPostRow | undefined;
  if (!row) return null;
  const author = getUserById(row.author_id, viewerId);
  if (!author) return null;
  const parent = row.reply_to_id ? db.prepare("SELECT u.username FROM posts p JOIN users u ON u.id = p.author_id WHERE p.id = ?").get(row.reply_to_id) as { username: string } | undefined : undefined;
  return {
    id: row.id,
    text: row.text,
    createdAt: row.created_at,
    conversationId: row.conversation_id,
    replyToId: row.reply_to_id,
    replyToUsername: parent?.username ?? null,
    quoteId: row.quote_id,
    author,
    media: parseMedia(row.media_json),
    quotedPost: row.quote_id && depth < 1 ? getPostById(row.quote_id, viewerId, depth + 1) : null,
    metrics: {
      replies: scalarCount("SELECT COUNT(*) AS count FROM posts WHERE reply_to_id = ?", row.id),
      reposts: scalarCount("SELECT COUNT(*) AS count FROM reposts WHERE post_id = ?", row.id),
      likes: scalarCount("SELECT COUNT(*) AS count FROM likes WHERE post_id = ?", row.id),
      bookmarks: scalarCount("SELECT COUNT(*) AS count FROM bookmarks WHERE post_id = ?", row.id),
      views: row.view_count,
    },
    viewer: {
      liked: viewerId ? Boolean(db.prepare("SELECT 1 FROM likes WHERE user_id = ? AND post_id = ?").get(viewerId, row.id)) : false,
      reposted: viewerId ? Boolean(db.prepare("SELECT 1 FROM reposts WHERE user_id = ? AND post_id = ?").get(viewerId, row.id)) : false,
      bookmarked: viewerId ? Boolean(db.prepare("SELECT 1 FROM bookmarks WHERE user_id = ? AND post_id = ?").get(viewerId, row.id)) : false,
    },
  };
}

type PostListOptions = {
  viewerId?: string;
  mode?: "for-you" | "following" | "bookmarks" | "profile" | "replies" | "media" | "likes" | "search";
  username?: string;
  query?: string;
  parentId?: string;
  conversationId?: string;
  limit?: number;
};

export function getPosts(options: PostListOptions = {}): Post[] {
  const limit = Math.min(options.limit ?? 30, 100);
  const viewer = options.viewerId;
  let sql = "SELECT DISTINCT p.id, p.created_at FROM posts p JOIN users u ON u.id = p.author_id";
  const params: unknown[] = [];

  if (options.mode === "following" && viewer) {
    sql += " LEFT JOIN follows f ON f.followed_id = p.author_id AND f.follower_id = ? WHERE (f.follower_id IS NOT NULL OR p.author_id = ?) AND p.reply_to_id IS NULL";
    params.push(viewer, viewer);
  } else if (options.mode === "bookmarks" && viewer) {
    sql += " JOIN bookmarks b ON b.post_id = p.id WHERE b.user_id = ?";
    params.push(viewer);
  } else if (options.mode === "likes" && options.username) {
    sql += " JOIN likes l ON l.post_id = p.id JOIN users lu ON lu.id = l.user_id WHERE lu.username = ? COLLATE NOCASE";
    params.push(options.username);
  } else if (options.mode === "profile" && options.username) {
    sql += " WHERE u.username = ? COLLATE NOCASE AND p.reply_to_id IS NULL";
    params.push(options.username);
  } else if (options.mode === "replies" && options.username) {
    sql += " WHERE u.username = ? COLLATE NOCASE";
    params.push(options.username);
  } else if (options.mode === "media" && options.username) {
    sql += " WHERE u.username = ? COLLATE NOCASE AND p.media_json <> '[]'";
    params.push(options.username);
  } else if (options.mode === "search" && options.query) {
    sql += " WHERE (p.text LIKE ? OR u.username LIKE ? OR u.name LIKE ?)";
    const query = `%${options.query}%`;
    params.push(query, query, query);
  } else if (options.parentId) {
    sql += " WHERE p.reply_to_id = ?";
    params.push(options.parentId);
  } else if (options.conversationId) {
    sql += " WHERE p.conversation_id = ?";
    params.push(options.conversationId);
  } else {
    sql += " WHERE p.reply_to_id IS NULL";
  }

  sql += " ORDER BY p.created_at DESC LIMIT ?";
  params.push(limit);
  const rows = db.prepare(sql).all(...params) as { id: string }[];
  return rows.map(({ id }) => getPostById(id, viewer)).filter((post): post is Post => Boolean(post));
}

export function createPost(authorId: string, input: { text: string; replyToId?: string; quoteId?: string; media?: Media[] }): Post {
  const id = newId();
  const parent = input.replyToId ? db.prepare("SELECT author_id, conversation_id FROM posts WHERE id = ?").get(input.replyToId) as { author_id: string; conversation_id: string } | undefined : undefined;
  const conversationId = parent?.conversation_id ?? id;
  db.prepare(`INSERT INTO posts (id,author_id,text,reply_to_id,quote_id,conversation_id,media_json,view_count,created_at)
    VALUES (?,?,?,?,?,?,?,0,?)`).run(id, authorId, input.text, input.replyToId ?? null, input.quoteId ?? null, conversationId, JSON.stringify(input.media ?? []), new Date().toISOString());
  if (parent && parent.author_id !== authorId) addNotification(parent.author_id, authorId, "reply", id);
  const mentions = input.text.match(/@([a-zA-Z0-9_]{1,15})/g) ?? [];
  for (const mention of mentions) {
    const user = getUserByUsername(mention.slice(1));
    if (user && user.id !== authorId && user.id !== parent?.author_id) addNotification(user.id, authorId, "mention", id);
  }
  return getPostById(id, authorId)!;
}

export function deletePost(postId: string, userId: string): boolean {
  return db.prepare("DELETE FROM posts WHERE id = ? AND author_id = ?").run(postId, userId).changes > 0;
}

function addNotification(userId: string, actorId: string, type: string, postId?: string) {
  if (userId === actorId) return;
  db.prepare("INSERT INTO notifications (id,user_id,actor_id,type,post_id,is_read,created_at) VALUES (?,?,?,?,?,0,?)")
    .run(newId(), userId, actorId, type, postId ?? null, new Date().toISOString());
}

export function setPostAction(action: "likes" | "reposts" | "bookmarks", userId: string, postId: string, enabled: boolean): boolean {
  if (!getPostById(postId)) return false;
  const owner = db.prepare("SELECT author_id FROM posts WHERE id = ?").get(postId) as { author_id: string };
  if (enabled) {
    db.prepare(`INSERT OR IGNORE INTO ${action} (user_id,post_id,created_at) VALUES (?,?,?)`).run(userId, postId, new Date().toISOString());
    if (action !== "bookmarks") addNotification(owner.author_id, userId, action === "likes" ? "like" : "repost", postId);
  } else {
    db.prepare(`DELETE FROM ${action} WHERE user_id = ? AND post_id = ?`).run(userId, postId);
  }
  return true;
}

export function setFollow(userId: string, targetId: string, enabled: boolean): boolean {
  if (userId === targetId || !getUserById(targetId)) return false;
  if (enabled) {
    db.prepare("INSERT OR IGNORE INTO follows (follower_id,followed_id,created_at) VALUES (?,?,?)").run(userId, targetId, new Date().toISOString());
    addNotification(targetId, userId, "follow");
  } else {
    db.prepare("DELETE FROM follows WHERE follower_id = ? AND followed_id = ?").run(userId, targetId);
  }
  return true;
}

export function getSuggestedUsers(viewerId: string, limit = 3): User[] {
  const rows = db.prepare(`SELECT * FROM users u WHERE u.id <> ? AND NOT EXISTS (
      SELECT 1 FROM follows f WHERE f.follower_id = ? AND f.followed_id = u.id
    ) ORDER BY u.verified DESC, u.created_at ASC LIMIT ?`).all(viewerId, viewerId, limit) as DbUserRow[];
  return rows.map((row) => mapUser(row, viewerId));
}

export function getRelatedUsers(userId: string, relation: "followers" | "following", viewerId: string): User[] {
  const sql = relation === "followers"
    ? "SELECT u.* FROM follows f JOIN users u ON u.id = f.follower_id WHERE f.followed_id = ? ORDER BY f.created_at DESC"
    : "SELECT u.* FROM follows f JOIN users u ON u.id = f.followed_id WHERE f.follower_id = ? ORDER BY f.created_at DESC";
  return (db.prepare(sql).all(userId) as DbUserRow[]).map((row) => mapUser(row, viewerId));
}

export type ApiTokenSummary = { id: string; name: string; prefix: string; lastUsedAt: string | null; expiresAt: string | null; createdAt: string };

export function createApiToken(userId: string, name: string, expiresAt?: string): { token: string; record: ApiTokenSummary } {
  const token = `xtr_${randomBytes(32).toString("base64url")}`;
  const id = newId();
  const createdAt = new Date().toISOString();
  const prefix = `${token.slice(0, 12)}…`;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  db.prepare("INSERT INTO api_tokens (id,user_id,name,token_hash,prefix,last_used_at,expires_at,created_at) VALUES (?,?,?,?,?,NULL,?,?)")
    .run(id, userId, name, tokenHash, prefix, expiresAt ?? null, createdAt);
  return { token, record: { id, name, prefix, lastUsedAt: null, expiresAt: expiresAt ?? null, createdAt } };
}

export function getUserIdByApiToken(token: string): string | null {
  if (!token.startsWith("xtr_")) return null;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const row = db.prepare("SELECT id,user_id,expires_at FROM api_tokens WHERE token_hash = ?").get(tokenHash) as { id: string; user_id: string; expires_at: string | null } | undefined;
  if (!row || (row.expires_at && new Date(row.expires_at) <= new Date())) return null;
  db.prepare("UPDATE api_tokens SET last_used_at = ? WHERE id = ?").run(new Date().toISOString(), row.id);
  return row.user_id;
}

export function getApiTokens(userId: string): ApiTokenSummary[] {
  return (db.prepare("SELECT id,name,prefix,last_used_at,expires_at,created_at FROM api_tokens WHERE user_id = ? ORDER BY created_at DESC").all(userId) as { id: string; name: string; prefix: string; last_used_at: string | null; expires_at: string | null; created_at: string }[])
    .map((row) => ({ id: row.id, name: row.name, prefix: row.prefix, lastUsedAt: row.last_used_at, expiresAt: row.expires_at, createdAt: row.created_at }));
}

export function deleteApiToken(userId: string, id: string): boolean {
  return db.prepare("DELETE FROM api_tokens WHERE id = ? AND user_id = ?").run(id, userId).changes > 0;
}

export function getTrends(): Trend[] {
  return [
    { category: "Trending in United States", name: "Open source", posts: 18400 },
    { category: "Technology · Trending", name: "#BuildInPublic", posts: 127000 },
    { category: "Sports · Trending", name: "Detroit", posts: 24500 },
    { category: "Trending", name: "Aurora", posts: 89100 },
    { category: "Design · Trending", name: "Interface design", posts: 6280 },
  ];
}

export function getNotifications(userId: string): Notification[] {
  const rows = db.prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50").all(userId) as { id: string; actor_id: string; type: Notification["type"]; post_id: string | null; is_read: number; created_at: string }[];
  return rows.map((row) => ({
    id: row.id,
    type: row.type,
    actor: getUserById(row.actor_id, userId)!,
    post: row.post_id ? getPostById(row.post_id, userId) : null,
    read: Boolean(row.is_read),
    createdAt: row.created_at,
  }));
}

export type ConversationPreview = { id: string; user: User; lastMessage: string; lastMessageAt: string; unread: boolean };
export type ChatMessage = { id: string; text: string; createdAt: string; mine: boolean; sender: User };

export function getConversations(userId: string): ConversationPreview[] {
  const rows = db.prepare(`SELECT c.id,
      (SELECT cm2.user_id FROM conversation_members cm2 WHERE cm2.conversation_id = c.id AND cm2.user_id <> ? LIMIT 1) AS other_id,
      (SELECT text FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_message,
      (SELECT created_at FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_at,
      cm.last_read_at
    FROM conversations c JOIN conversation_members cm ON cm.conversation_id = c.id
    WHERE cm.user_id = ? ORDER BY last_at DESC`).all(userId, userId) as { id: string; other_id: string; last_message: string; last_at: string; last_read_at: string | null }[];
  return rows.map((row) => ({ id: row.id, user: getUserById(row.other_id, userId)!, lastMessage: row.last_message, lastMessageAt: row.last_at, unread: !row.last_read_at || row.last_read_at < row.last_at }));
}

export function getMessages(conversationId: string, userId: string): ChatMessage[] {
  const member = db.prepare("SELECT 1 FROM conversation_members WHERE conversation_id = ? AND user_id = ?").get(conversationId, userId);
  if (!member) return [];
  const rows = db.prepare("SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC").all(conversationId) as { id: string; sender_id: string; text: string; created_at: string }[];
  return rows.map((row) => ({ id: row.id, text: row.text, createdAt: row.created_at, mine: row.sender_id === userId, sender: getUserById(row.sender_id, userId)! }));
}

export function sendMessage(conversationId: string, senderId: string, text: string): ChatMessage | null {
  const member = db.prepare("SELECT 1 FROM conversation_members WHERE conversation_id = ? AND user_id = ?").get(conversationId, senderId);
  if (!member) return null;
  const id = newId();
  const createdAt = new Date().toISOString();
  db.prepare("INSERT INTO messages (id,conversation_id,sender_id,text,created_at) VALUES (?,?,?,?,?)").run(id, conversationId, senderId, text, createdAt);
  return { id, text, createdAt, mine: true, sender: getUserById(senderId, senderId)! };
}
