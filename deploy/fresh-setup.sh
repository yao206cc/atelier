#!/usr/bin/env bash
# Fresh production setup — nothing is migrated from the old site.
#
#   sudo bash fresh-setup.sh plus7.store you@example.com [zerossl|letsencrypt]
#
# What it does:
#   1. removes whatever currently owns 80/443 (old nginx container, host nginx)
#   2. installs acme.sh (if missing) and registers an ACME account
#   3. issues a NEW certificate with HTTP-01 (standalone) and installs it to
#      /srv/atelier/certs, with pre/post hooks so renewals pause the container
#   4. creates /srv/atelier (dirs, .env)
#
# After this, `git push` deploys the app; certificates renew on their own.
set -euo pipefail

DOMAIN="${1:-}"
EMAIL="${2:-}"
CA="${3:-zerossl}"
APP_DIR=/srv/atelier

if [ -z "$DOMAIN" ] || [ -z "$EMAIL" ]; then
  echo "usage: sudo bash $0 <domain> <email> [zerossl|letsencrypt]" >&2
  exit 1
fi

echo "==> 1/4 Freeing ports 80/443"
for id in $(docker ps -aq --filter publish=80 2>/dev/null; docker ps -aq --filter publish=443 2>/dev/null); do
  name="$(docker inspect -f '{{.Name}}' "$id" 2>/dev/null | tr -d '/')"
  echo "    removing container: ${name:-$id}"
  docker rm -f "$id" >/dev/null
done
if systemctl list-unit-files 2>/dev/null | grep -q '^nginx\.service'; then
  echo "    disabling host nginx"
  systemctl disable --now nginx >/dev/null 2>&1 || true
fi
# Anything still holding the ports would break the ACME challenge.
if ss -ltn 2>/dev/null | grep -qE ':(80|443)\b'; then
  echo "WARNING: something still listens on 80/443:" >&2
  ss -ltnp | grep -E ':(80|443)\b' >&2 || true
fi

echo "==> 2/4 acme.sh"
if ! command -v acme.sh >/dev/null 2>&1; then
  curl -fsSL https://get.acme.sh | sh -s "email=$EMAIL" >/dev/null
  export PATH="$HOME/.acme.sh:$PATH"
fi
acme.sh --set-default-ca --server "$CA" >/dev/null 2>&1 || true
acme.sh --register-account -m "$EMAIL" --server "$CA" >/dev/null 2>&1 || true
echo "    CA: $CA"

echo "==> 3/4 Issuing a new certificate for $DOMAIN"
# standalone needs port 80; the hooks stop/start the app's nginx on renewal.
acme.sh --issue -d "$DOMAIN" --standalone --server "$CA" \
  --pre-hook  "docker stop atelier-nginx >/dev/null 2>&1 || true" \
  --post-hook "docker start atelier-nginx >/dev/null 2>&1 || true"

mkdir -p "$APP_DIR/certs"
acme.sh --install-cert -d "$DOMAIN" --server "$CA" \
  --fullchain-file "$APP_DIR/certs/fullchain.pem" \
  --key-file       "$APP_DIR/certs/key.pem" \
  --reloadcmd      "docker restart atelier-nginx >/dev/null 2>&1 || true"
chmod 600 "$APP_DIR/certs/key.pem"
echo "    installed: $APP_DIR/certs/{fullchain.pem,key.pem}"

echo "==> 4/4 Application directory"
# The deploy workflow connects as a normal user and must be able to update .env.
OWNER="${SUDO_USER:-$(id -un)}"
mkdir -p "$APP_DIR"/{nginx,acme,data/uploads}
if [ ! -f "$APP_DIR/.env" ]; then
  cat > "$APP_DIR/.env" <<EOF
SITE_URL=https://$DOMAIN
IMAGE=
EOF
  echo "    wrote $APP_DIR/.env"
else
  echo "    keeping existing $APP_DIR/.env"
fi
chown -R "$OWNER" "$APP_DIR"
chmod 600 "$APP_DIR/.env"
chmod 600 "$APP_DIR/certs/key.pem"

echo "==> Docker access for user $OWNER"
if sudo -u "$OWNER" docker info >/dev/null 2>&1; then
  echo "    $OWNER can use docker"
else
  usermod -aG docker "$OWNER" >/dev/null 2>&1 || true
  echo "    added $OWNER to the docker group — log out and back in (or run: newgrp docker)"
fi

echo
echo "Certificate renewal is already scheduled by acme.sh (cron)."
echo "It stops atelier-nginx for the challenge and starts it again afterwards."
echo
echo "Next: git push origin main"
echo "The workflow connects as $OWNER, builds nothing, and runs docker compose up -d here."
echo
echo "GitHub secret SERVER_USER must be: $OWNER"
echo "Firewall: allow TCP 80 and 443 (80 must stay reachable for renewals)."
echo "IPv6: if validation fails and the domain has an AAAA record, either"
echo "      remove it temporarily or re-issue with --listen-v6."
