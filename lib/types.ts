export type User = {
  id: string;
  name: string;
  username: string;
  bio: string;
  location: string;
  website: string;
  avatarUrl: string | null;
  avatarColor: string;
  bannerUrl: string | null;
  verified: boolean;
  joinedAt: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  followedByViewer: boolean;
};

export type Media = {
  type: "photo" | "video" | "gif";
  url: string;
  alt: string;
};

export type Post = {
  id: string;
  text: string;
  createdAt: string;
  conversationId: string;
  replyToId: string | null;
  replyToUsername: string | null;
  quoteId: string | null;
  author: User;
  media: Media[];
  quotedPost: Post | null;
  metrics: {
    replies: number;
    reposts: number;
    likes: number;
    bookmarks: number;
    views: number;
  };
  viewer: {
    liked: boolean;
    reposted: boolean;
    bookmarked: boolean;
  };
};

export type Trend = {
  category: string;
  name: string;
  posts: number;
};

export type Notification = {
  id: string;
  type: "like" | "repost" | "follow" | "reply" | "mention";
  createdAt: string;
  read: boolean;
  actor: User;
  post: Post | null;
};
