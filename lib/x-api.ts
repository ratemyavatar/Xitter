import type { Post, User } from "@/lib/types";

export type XApiUser = {
  id: string;
  name: string;
  username: string;
  created_at?: string;
  description?: string;
  location?: string;
  profile_image_url?: string | null;
  profile_banner_url?: string | null;
  verified?: boolean;
  public_metrics?: {
    followers_count: number;
    following_count: number;
    tweet_count: number;
    listed_count: number;
  };
};

export function toXApiUser(user: User): XApiUser {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    created_at: user.joinedAt,
    description: user.bio,
    location: user.location,
    profile_image_url: user.avatarUrl,
    profile_banner_url: user.bannerUrl,
    verified: user.verified,
    public_metrics: {
      followers_count: user.followersCount,
      following_count: user.followingCount,
      tweet_count: user.postsCount,
      listed_count: 0,
    },
  };
}

export function toXApiPost(post: Post) {
  const referenced = [
    ...(post.replyToId ? [{ type: "replied_to", id: post.replyToId }] : []),
    ...(post.quoteId ? [{ type: "quoted", id: post.quoteId }] : []),
  ];
  return {
    id: post.id,
    text: post.text,
    edit_history_tweet_ids: [post.id],
    author_id: post.author.id,
    conversation_id: post.conversationId,
    created_at: post.createdAt,
    lang: "en",
    reply_settings: "everyone",
    ...(referenced.length ? { referenced_tweets: referenced } : {}),
    ...(post.media.length ? { attachments: { media_keys: post.media.map((_, index) => `${post.id}_${index}`) } } : {}),
    public_metrics: {
      retweet_count: post.metrics.reposts,
      reply_count: post.metrics.replies,
      like_count: post.metrics.likes,
      quote_count: 0,
      bookmark_count: post.metrics.bookmarks,
      impression_count: post.metrics.views,
    },
  };
}

export function postEnvelope(posts: Post[]) {
  const users = [...new Map(posts.flatMap((post) => [post.author, ...(post.quotedPost ? [post.quotedPost.author] : [])]).map((user) => [user.id, user])).values()];
  const media = posts.flatMap((post) => post.media.map((item, index) => ({
    media_key: `${post.id}_${index}`,
    type: item.type,
    url: item.url,
    alt_text: item.alt,
  })));
  return {
    data: posts.map(toXApiPost),
    includes: {
      users: users.map(toXApiUser),
      ...(media.length ? { media } : {}),
    },
    meta: { result_count: posts.length, newest_id: posts[0]?.id, oldest_id: posts.at(-1)?.id },
  };
}
