#!/usr/bin/env bash
# Runs on the server. Deploys IMAGE into the compose stack, keeps the previous
# image for automatic rollback, and leaves certificates/uploads/config alone.
#
# Environment (provided by the workflow):
#   IMAGE            full image reference, e.g. ghcr.io/owner/repo:sha
#   REGISTRY         registry host, used for docker login
#   REGISTRY_USER    registry username
#   SITE_URL         public URL (only used to create .env when missing)
#   CONTAINER_NAME   container to health-check (default atelier-web)
#
# /tmp/atelier-registry-pass (optional) holds the registry token on stdin.
set -eu

: "${IMAGE:?IMAGE is required}"
: "${REGISTRY:?REGISTRY is required}"
: "${REGISTRY_USER:?REGISTRY_USER is required}"
: "${SITE_URL:=https://plus7.store}"
: "${CONTAINER_NAME:=atelier-web}"

APP_DIR=/srv/atelier
cd "$APP_DIR" 2>/dev/null || {
  echo "ERROR: $APP_DIR is missing — run deploy/fresh-setup.sh on the server first." >&2
  exit 1
}

if ! docker info >/dev/null 2>&1; then
  echo "ERROR: $(id -un) cannot use Docker. Run: sudo usermod -aG docker $(id -un)" >&2
  exit 1
fi

# .env holds deployment state; only IMAGE is rewritten, everything else is kept.
if [ ! -f .env ]; then
  printf 'SITE_URL=%s\nIMAGE=\n' "$SITE_URL" > .env
  chmod 600 .env
fi
grep -q '^SITE_URL=' .env || { echo "ERROR: .env needs SITE_URL" >&2; exit 1; }
PREV_IMAGE="$(grep -E '^IMAGE=' .env | cut -d= -f2- || true)"

# Config files are synced from the repository, but certs/, acme/ and uploads/ are
# never touched by a deploy.
[ -f /tmp/docker-compose.stack.yml ] && cp /tmp/docker-compose.stack.yml ./docker-compose.yml
[ -f /tmp/nginx.container.conf ] && cp /tmp/nginx.container.conf ./nginx.container.conf.disabled

DOMAIN="$(sed -n 's|^SITE_URL=https://||p' .env | head -1)"
NGINX_CHANGED=0
if [ -n "$DOMAIN" ] && [ -f ./nginx.container.conf.disabled ]; then
  mkdir -p ./nginx
  sed "s|plus7.store|$DOMAIN|g" ./nginx.container.conf.disabled > /tmp/atelier-nginx.conf
  if ! cmp -s /tmp/atelier-nginx.conf ./nginx/default.conf; then
    cp /tmp/atelier-nginx.conf ./nginx/default.conf
    NGINX_CHANGED=1
  fi
fi

sed -i '/^IMAGE=/d' .env
printf 'IMAGE=%s\n' "$IMAGE" >> .env

if [ -s /tmp/atelier-registry-pass ]; then
  trap 'rm -f /tmp/atelier-registry-pass' EXIT
  docker login "$REGISTRY" -u "$REGISTRY_USER" --password-stdin < /tmp/atelier-registry-pass
fi

echo "pulling $IMAGE"
docker compose pull web
# Only the app container is replaced; nginx keeps running unless it is missing.
docker compose up -d --no-deps web
docker compose ps --status running --format '{{.Service}}' 2>/dev/null | grep -qx nginx \
  || docker compose up -d --no-deps nginx
docker image prune -f --filter "until=168h" >/dev/null 2>&1 || true

status=starting
for _ in $(seq 1 30); do
  status="$(docker inspect --format '{{.State.Health.Status}}' "$CONTAINER_NAME" 2>/dev/null || echo starting)"
  [ "$status" = "healthy" ] && break
  sleep 3
done
echo "health=$status"

if [ "$NGINX_CHANGED" = "1" ]; then
  docker compose restart nginx
  echo "nginx restarted with the updated vhost"
fi

if [ "$status" != "healthy" ]; then
  docker compose logs --tail 40 web || true
  if [ -n "${PREV_IMAGE:-}" ] && [ "$PREV_IMAGE" != "$IMAGE" ]; then
    echo "rollback: restoring $PREV_IMAGE"
    sed -i "s|^IMAGE=.*|IMAGE=$PREV_IMAGE|" .env
    docker compose up -d --remove-orphans || true
  fi
  exit 1
fi

echo "deployed $IMAGE"
