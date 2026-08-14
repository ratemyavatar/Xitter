# Xitter product and API parity research

Research snapshot: August 13, 2026. This is a clean-room behavior and layout reference, not copied X source code or content.

## Web application structure

Current X web behavior uses a responsive three-column desktop shell:

- Fixed left navigation with Home, Explore, Notifications, Messages, Grok, Bookmarks, Communities, Premium, profile/more actions, and a prominent Post control.
- A roughly 600px center content column with one-pixel separators.
- A right discovery rail with search, trends, follow suggestions, and legal/footer links.
- The right rail disappears at tablet widths; left navigation becomes icon-only.
- Mobile uses a full-width timeline, compact top context, bottom navigation, and floating compose action.

Xitter reproduces these information-density and responsive patterns while using independent assets and the Inter typeface. X uses the proprietary Chirp family, so bundling Chirp would not be appropriate.

## Timeline and conversation behavior

- Home has persistent **For you** and **Following** tabs.
- Following is reverse chronological and limited to followed accounts.
- For You may include followed accounts, recommendations, reposts, and promoted content.
- Replies are Posts connected through a conversation root. Relevant replies can appear in Home; profile replies have a dedicated tab.
- Posts support text, photos/GIF/video, replies, quote posts, reposts, likes, bookmarks, views, mentions, hashtags, reply controls, and edit history.
- Standard posts allow 280 characters and up to four photos, a GIF, or a video. Premium long posts are a separate capability.
- Bookmarks are private.

Xitter's current feed uses a deterministic all-post For You feed and reverse-chronological Following feed. The database models replies, quotes, conversation IDs, reactions, bookmarks, mentions, and media so ranking can evolve independently.

## Profile behavior

Profile presentation includes:

- 3:1 banner area with an overlapping circular avatar
- Display name, handle, verification, bio, location, website, joined date
- Following/follower counts
- Posts, Replies, Highlights, Media, and Likes tabs
- Follow/edit profile and overflow actions

## Discovery and private surfaces

- Explore includes search, category tabs, featured news, and personalized trends.
- Notifications have All, Verified, and Mentions tabs and distinguish follows, likes, reposts, replies, and mentions.
- Messages use a conversation list and a detail pane on desktop, with a single-pane transition on mobile.
- Communities provide member-scoped timelines and discovery.

## API object model

X API v2 shaped the compatibility layer:

- JSON resource envelopes use `data`, optional `includes`, and `meta`.
- IDs are strings.
- A Post's defaults are `id`, `text`, and `edit_history_tweet_ids`.
- Rich fields include `author_id`, `conversation_id`, `created_at`, `lang`, `attachments`, `referenced_tweets`, `reply_settings`, and `public_metrics`.
- `referenced_tweets` identifies replied-to, quoted, and reposted relationships.
- `public_metrics` includes repost, reply, like, quote, bookmark, and impression counts.
- Related users/media are represented through `includes`.
- Users expose name, username, description, location, profile image/banner, verification, creation time, and public metrics.

Xitter mirrors this shape on `/api/2` while retaining its own namespace, authentication, database, and data.

## Primary research sources

- X API overview: https://docs.x.com/x-api/overview
- X API data dictionary: https://docs.x.com/x-api/fundamentals/data-dictionary
- Fields: https://docs.x.com/x-api/fundamentals/fields
- Expansions: https://docs.x.com/x-api/fundamentals/expansions
- X timeline behavior: https://help.x.com/en/using-x/x-timeline
- Types of Posts: https://help.x.com/en/using-x/types-of-posts
- Posting: https://help.x.com/en/using-x/how-to-post
- Replies and mentions: https://help.x.com/en/using-x/mentions-and-replies
- Bookmarks: https://help.x.com/en/using-x/bookmarks
- Lists: https://help.x.com/en/using-x/x-lists
- Communities: https://help.x.com/en/using-x/communities
- Trends: https://help.x.com/en/using-x/x-trending-faqs
- Premium: https://help.x.com/en/using-x/x-premium
- Grok on X: https://help.x.com/en/using-x/about-grok
- Developer display requirements: https://docs.x.com/developer-terms/display-requirements

## Deliberate differences

- Product name and marks are Xitter's.
- Demo people/content and media are synthetic.
- Inter replaces proprietary Chirp.
- There is no X credential collection, scraping, private endpoint access, or X data mirroring.
- Current scale is a single-host SQLite modular monolith suitable for friends/testing. Object storage, queues, PostgreSQL, and feed fan-out are future scaling stages.
