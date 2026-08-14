# Deploying Xitter through a Termix-managed server

Termix provides SSH, file, and Docker management for a server you control. It does not supply compute by itself. These instructions target a small Ubuntu/Debian VPS or home server reachable through Termix.

## Recommended host

- 2 CPU cores
- 2 GB RAM minimum
- 10 GB available storage plus media growth
- Docker Engine and Docker Compose v2
- A domain pointing to the host
- TCP 80/443 exposed publicly; keep port 3000 private when possible

## 1. Connect and prepare

Open the host terminal in Termix:

```bash
sudo apt update
sudo apt install -y git ca-certificates curl openssl
# Install Docker from Docker's official repository if it is not already present.
docker --version
docker compose version
```

Do not paste private SSH keys, production session secrets, or API tokens into repository files or chat.

## 2. Install Xitter

```bash
sudo mkdir -p /opt/xitter
sudo chown "$USER":"$USER" /opt/xitter
git clone <repository-url> /opt/xitter
cd /opt/xitter
cp .env.example .env
SECRET=$(openssl rand -hex 32)
printf 'SESSION_SECRET=%s\nDATABASE_PATH=/app/data/xitter.db\nAPP_URL=https://social.example.com\nCOOKIE_SECURE=true\nPORT=3000\n' "$SECRET" > .env
chmod 600 .env
docker compose up -d --build
curl http://127.0.0.1:3000/api/health
```

## 3. TLS reverse proxy

A Caddy example:

```caddyfile
social.example.com {
  encode zstd gzip
  reverse_proxy 127.0.0.1:3000
  header {
    Strict-Transport-Security "max-age=31536000; includeSubDomains"
    X-Content-Type-Options nosniff
    Referrer-Policy strict-origin-when-cross-origin
  }
}
```

If Caddy is on the same Docker network, proxy to `xitter:3000` instead. Only expose Xitter's port to `127.0.0.1` when the reverse proxy runs on the host:

```yaml
ports:
  - "127.0.0.1:3000:3000"
```

## 4. Firewall

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

Do not expose the Docker socket over TCP. Restrict Termix itself with TLS, strong authentication, 2FA, and preferably a private network such as Tailscale.

## 5. Backups

Stop writes for a consistent simple backup:

```bash
cd /opt/xitter
docker compose stop xitter
mkdir -p backups
docker run --rm \
  -v xitter_xitter-data:/data:ro \
  -v "$PWD/backups:/backup" \
  alpine tar czf "/backup/xitter-$(date +%F-%H%M).tar.gz" -C /data .
docker compose start xitter
```

Copy backups off the host and test restores. A backup stored only beside the production volume is not sufficient.

Restore into a new empty volume:

```bash
docker compose down
docker volume rm xitter_xitter-data
docker volume create xitter_xitter-data
docker run --rm \
  -v xitter_xitter-data:/data \
  -v "$PWD/backups:/backup:ro" \
  alpine tar xzf /backup/YOUR_BACKUP.tar.gz -C /data
docker compose up -d
```

## 6. Operations

```bash
# Status and health
docker compose ps
curl -fsS http://127.0.0.1:3000/api/health

# Logs
docker compose logs --tail=200 xitter

# Resource use
docker stats xitter

# Upgrade
git pull
docker compose up -d --build
```

Set an uptime monitor against `/api/health`. Rotate `SESSION_SECRET` only with an understood logout event: changing it invalidates every active session.
