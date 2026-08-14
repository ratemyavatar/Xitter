import { describe, expect, it } from "vitest";
import { postEnvelope, toXApiPost, toXApiUser } from "@/lib/x-api";
import type { Post, User } from "@/lib/types";

const user: User = { id: "1", name: "Test User", username: "test", bio: "Bio", location: "Detroit", website: "example.com", avatarUrl: null, avatarColor: "#123456", bannerUrl: null, verified: true, joinedAt: "2026-01-01T00:00:00.000Z", followersCount: 2, followingCount: 3, postsCount: 4, followedByViewer: false };
const post: Post = { id: "10", text: "hello", createdAt: "2026-01-02T00:00:00.000Z", conversationId: "10", replyToId: null, replyToUsername: null, quoteId: null, author: user, media: [], quotedPost: null, metrics: { replies: 1, reposts: 2, likes: 3, bookmarks: 4, views: 5 }, viewer: { liked: false, reposted: false, bookmarked: false } };

describe("X API compatibility transforms", () => {
  it("maps users to v2 field names", () => { expect(toXApiUser(user)).toMatchObject({ id: "1", username: "test", public_metrics: { followers_count: 2, tweet_count: 4 } }); });
  it("maps posts and public metrics", () => { expect(toXApiPost(post)).toMatchObject({ id: "10", text: "hello", edit_history_tweet_ids: ["10"], public_metrics: { like_count: 3, impression_count: 5 } }); });
  it("creates data/includes/meta envelopes", () => { const value = postEnvelope([post]); expect(value.data).toHaveLength(1); expect(value.includes.users).toHaveLength(1); expect(value.meta).toEqual({ result_count: 1, newest_id: "10", oldest_id: "10" }); });
});
