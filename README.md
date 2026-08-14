# Xitter

A self-hosted, independent social network with an X-style web experience and an X API v2-shaped developer API. Xitter stores its own users and content; it does not scrape X or require an X account.

## Included now

- Responsive three-column desktop layout and mobile bottom navigation
- Landing, signup, login, and one-click seeded demo
- For You and chronological Following timelines
- Profiles, followers, following, profile tabs, and verified presentation
- Posts, replies, threads, quote presentation, reposts, likes, bookmarks, views, hashtags, and mentions
- Explore, trends, search, notifications, Communities, Premium, Grok shell, and settings
- Private messages with a functional seeded conversation
- Dark and light display modes
- SQLite persistence, Argon2id password hashes, signed HTTP-only sessions
- Personal Bearer API tokens stored as SHA-256 hashes
- X API v2-style resources, envelopes, metrics, includes, errors, and string IDs
- Docker/Compose production build with persistent storage and health checks

> Xitter is not affiliated with or endorsed by X Corp. The implementation is original and uses its own branding, assets, accounts, and data.

## Local development

Requirements: Node.js 22+ and npm.

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`.

Seeded demo credentials:

```text
demo@xitter.local
demo1234
```

The landing page also has an **Explore the live demo** button.

## Quality checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## API

Authenticated browser requests use the Xitter session cookie. External clients use a personal Bearer token created under **Settings → Developer API tokens**.

```bash
curl http://localhost:3000/api/2/users/me \
  -H "Authorization: Bearer xtr_your_token"

curl -X POST http://localhost:3000/api/2/tweets \
  -H "Authorization: Bearer xtr_your_token" \
  -H "Content-Type: application/json" \
  -d '{"text":"Hello from Xitter"}'
```

Interactive endpoint documentation is available at `/api-docs` after login.

Implemented groups include:

- `GET/POST /api/2/tweets`
- `GET/DELETE /api/2/tweets/:id`
- `GET /api/2/tweets/search/recent`
- `GET /api/2/users/me`
- `GET /api/2/users/by/username/:username`
- User Post and reverse-chronological timelines
- Likes, reposts, bookmarks, and follows
- Xitter token management and direct-message routes

## Docker deployment (including a server managed through Termix)

Termix is a server-management/SSH interface rather than an application host. Use Termix to connect to a Linux server with Docker Engine and Docker Compose installed, then run:

```bash
git clone <your-repository-url> xitter
cd xitter
cp .env.example .env
openssl rand -hex 32
# Put the generated value in .env as SESSION_SECRET
# Set APP_URL to the public HTTPS URL
docker compose up -d --build
docker compose ps
docker compose logs -f xitter
```

Xitter listens on host port `3000`. Put Caddy, Traefik, Nginx Proxy Manager, or another TLS reverse proxy in front of it. The Compose volume `xitter-data` contains the SQLite database.

Back up the volume before upgrades:

```bash
docker compose stop xitter
docker run --rm \
  -v xitter_xitter-data:/data \
  -v "$PWD/backups:/backup" \
  alpine tar czf "/backup/xitter-$(date +%F-%H%M).tar.gz" -C /data .
docker compose start xitter
```

Upgrade:

```bash
git pull
docker compose up -d --build
docker image prune -f
```

See [`docs/TERMIX_DEPLOYMENT.md`](docs/TERMIX_DEPLOYMENT.md) for TLS, firewall, restore, and operations guidance.

## Data

By default, the database is `data/xitter.db`. The database initializes automatically and adds demo fixtures only when the users table is empty. Production stores it at `/app/data/xitter.db` in a persistent Docker volume.

## Current scope boundaries

This first full-stack foundation does not yet include video transcoding, object-storage uploads, email delivery, push notifications, payment processing, live Spaces, a real LLM provider, OAuth app authorization, ads, recommendation ML, or distributed feed fan-out. The architecture leaves these as separate adapters rather than pretending they are complete.

Research notes and the parity matrix live in [`docs/PRODUCT_RESEARCH.md`](docs/PRODUCT_RESEARCH.md).
