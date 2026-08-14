import { z } from "zod";

export const postInput = z.object({
  text: z.string().trim().max(280).default(""),
  reply: z.object({ in_reply_to_tweet_id: z.string() }).optional(),
  quote_tweet_id: z.string().optional(),
  media: z.object({ media_ids: z.array(z.string()).max(4) }).optional(),
}).refine((value) => value.text.length > 0 || (value.media?.media_ids.length ?? 0) > 0, "Post text or media is required");

export const loginInput = z.object({
  identifier: z.string().trim().min(1),
  password: z.string().min(6).max(128),
});

export const registerInput = z.object({
  name: z.string().trim().min(1).max(50),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,15}$/),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128),
});
