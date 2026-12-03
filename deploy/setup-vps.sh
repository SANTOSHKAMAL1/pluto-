#!/usr/bin/env bash
# Pluto: one-command install/update on an Ubuntu/Debian VPS (Hostinger).
#   curl -fsSL https://raw.githubusercontent.com/santoshkamal1/pluto-/main/deploy/setup-vps.sh | sudo bash
#   (before merging to main: ... | sudo BRANCH=claude/jolly-clarke-x3m1a1 bash, using that branch in the URL too)
# Re-run it any time to update. Leaves your other apps (e.g. lingo.juooa.cloud on 8097) alone.
set -euo pipefail
DOMAIN="${DOMAIN:-pluto.juooa.cloud}"
PORT="${PORT:-8099}"
BRANCH="${BRANCH:-main}"
DIR=/var/www/pluto
REPO=https://github.com/santoshkamal1/pluto-.git

[ "$(id -u)" = 0 ] || { echo "Run as root (sudo)."; exit 1; }
echo "==> Installing Pluto for https://$DOMAIN (port $PORT, branch $BRANCH)"

# 1. tools
apt-get update -qq
apt-get install -y -qq git nginx curl >/dev/null
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null
  apt-get install -y -qq nodejs >/dev/null
fi
echo "    node $(node -v)"

# 2. code
if [ -d "$DIR/.git" ]; then
  git -C "$DIR" fetch -q origin "$BRANCH" && git -C "$DIR" checkout -q "$BRANCH" && git -C "$DIR" reset -q --hard "origin/$BRANCH"
else
  git clone -q -b "$BRANCH" "$REPO" "$DIR"
fi
cd "$DIR"
npm ci --no-audit --no-fund --loglevel=error
npm run build --silent

# 3. secrets (asked once, kept between updates)
if [ ! -f .env ] || ! grep -q '^GROQ_API_KEY=gsk_' .env; then
  read -rp "Paste your Groq API key (gsk_...): " KEY </dev/tty
  printf 'GROQ_API_KEY=%s\nGROQ_MODEL=openai/gpt-oss-120b\nPORT=%s\nDATA_DIR=%s/data\n' "$KEY" "$PORT" "$DIR" > .env
  chmod 600 .env
fi

# 4. service (auto-start on boot, restart on crash)
cat > /etc/systemd/system/pluto.service <<UNIT
[Unit]
Description=Pluto (React + Groq AI tutors)
After=network.target

[Service]
WorkingDirectory=$DIR
ExecStart=$(command -v node) server.js
Restart=always
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable -q pluto
systemctl restart pluto

# 5. nginx -> app
cat > /etc/nginx/sites-available/pluto <<NGX
server {
    listen 80;
    server_name $DOMAIN;
    client_max_body_size 2m;
    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 90s;
    }
}
NGX
ln -sf /etc/nginx/sites-available/pluto /etc/nginx/sites-enabled/pluto
nginx -t -q && systemctl reload nginx

# 6. HTTPS certificate on the server (no redirect: works with any Cloudflare SSL mode, no loops)
if command -v certbot >/dev/null || apt-get install -y -qq certbot python3-certbot-nginx >/dev/null; then
  certbot --nginx -n --agree-tos --register-unsafely-without-email -d "$DOMAIN" \
    || echo "    certbot failed: check the Cloudflare A record for $DOMAIN points here, then re-run."
fi

sleep 2
if curl -fs "http://127.0.0.1:$PORT/api/health"; then
  echo; echo "==> Done. Open https://$DOMAIN"
else
  echo "==> App did not start. Logs: journalctl -u pluto -n 50"; exit 1
fi
