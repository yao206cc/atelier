#!/usr/bin/env bash
# Read-only preflight for the Atelier deployment target.
# Run on the server:  bash preflight.sh plus7.store
set -uo pipefail

DOMAIN="${1:-plus7.store}"
ok()   { printf '  [ok]   %s\n' "$1"; }
warn() { printf '  [warn] %s\n' "$1"; }
bad()  { printf '  [FAIL] %s\n' "$1"; }

echo "== system =="
. /etc/os-release 2>/dev/null && echo "  ${PRETTY_NAME:-unknown}"
echo "  arch: $(uname -m)"
echo "  disk: $(df -h / | awk 'NR==2 {print $4" free of "$2}')"
echo "  mem : $(free -h | awk '/Mem:/ {print $2" total, "$7" available"}')"

echo "== docker =="
if command -v docker >/dev/null 2>&1; then
  ok "docker $(docker --version | awk '{print $3}' | tr -d ,)"
else
  bad "docker not installed"
fi
if docker compose version >/dev/null 2>&1; then
  ok "compose $(docker compose version --short)"
else
  bad "docker compose v2 plugin missing (apt install docker-compose-plugin)"
fi

echo "== ports =="
for port in 80 443 3000; do
  line="$(ss -ltnp 2>/dev/null | awk -v p=":$port" '$4 ~ p {print $0; exit}')"
  if [ -z "$line" ]; then
    ok "$port free"
  else
    case "$port" in
      3000) bad "3000 already in use: $line" ;;
      *)    ok  "$port in use (expected for nginx)" ;;
    esac
  fi
done

echo "== nginx =="
if command -v nginx >/dev/null 2>&1; then
  ok "nginx $(nginx -v 2>&1 | awk -F/ '{print $2}')"
  nginx -t 2>&1 | sed 's/^/    /'
else
  bad "nginx not installed"
fi

echo "== vhosts claiming $DOMAIN =="
conflicts="$(grep -rl "server_name[^;]*${DOMAIN}" /etc/nginx/sites-enabled /etc/nginx/conf.d 2>/dev/null || true)"
if [ -z "$conflicts" ]; then
  warn "none found — a new vhost will be created"
else
  printf '    %s\n' $conflicts
fi

echo "== certificates =="
for conf in $conflicts; do
  cert="$(grep -m1 'ssl_certificate ' "$conf" | sed 's/.*ssl_certificate[[:space:]]*//;s/;.*//')"
  key="$(grep -m1 'ssl_certificate_key ' "$conf" | sed 's/.*ssl_certificate_key[[:space:]]*//;s/;.*//')"
  [ -n "$cert" ] && { [ -f "$cert" ] && ok "cert: $cert" || bad "cert missing: $cert"; }
  [ -n "$key" ] && { [ -f "$key" ] && ok "key : $key" || bad "key missing: $key"; }
done
if command -v acme.sh >/dev/null 2>&1; then
  acme.sh --list 2>/dev/null | grep -i "$DOMAIN" | sed 's/^/    acme.sh: /' || warn "acme.sh present, no entry for $DOMAIN"
else
  warn "acme.sh not on PATH (certificate may be managed elsewhere)"
fi

echo "== app directory =="
if [ -f /srv/atelier/.env ]; then
  ok "/srv/atelier/.env exists"
  grep -E '^(SITE_URL|IMAGE)=' /srv/atelier/.env | sed 's/^/    /'
else
  warn "/srv/atelier/.env not created yet (server-setup.sh will create it)"
fi
