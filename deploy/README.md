# Deploying Atelier

One compose stack on the server — **nginx** (TLS, caching) + **web** (Next.js standalone).
GitHub Actions builds the image, pushes it to GHCR, and rolls the stack over SSH.
Nothing is built on the server.

```
push main        → build ghcr.io/yao206cc/atelier:<sha>  + :latest → deploy
push tag v1.4.0  → build ghcr.io/yao206cc/atelier:1.4.0            → deploy
rollback (manual)→ deploy an already-published tag
```

## What a deploy touches

Every deploy writes these three files from the repository:

| Path | Written by deploy |
| --- | --- |
| `/srv/atelier/docker-compose.yml` | from `deploy/docker-compose.stack.yml` |
| `/srv/atelier/nginx/default.conf` | re-rendered from `deploy/nginx.container.conf`, only rewritten when it changed |
| `/srv/atelier/.env` → `IMAGE=` line | replaced with the new image tag |

Everything else is preserved:

- `certs/fullchain.pem`, `certs/key.pem` — TLS material
- `acme/` — renewal challenges
- `data/uploads/` — customer uploads
- `.env` → `SITE_URL`, `NGINX_IMAGE`
- the running `nginx` container (restarted only when the vhost actually changed)

**No certificate is issued during a deploy.** Issuance happens once in
`deploy/fresh-setup.sh`; renewal is acme.sh's cron job (see below).

## First setup (once)

```bash
# on the server
scp deploy/fresh-setup.sh deploy/docker-compose.stack.yml deploy/nginx.container.conf ubuntu@<host>:/tmp/
ssh ubuntu@<host> 'sudo bash /tmp/fresh-setup.sh plus7.store you@example.com zerossl'
```

Secrets required by the workflow (Settings → Secrets and variables → Actions):

| Secret | Purpose |
| --- | --- |
| `SERVER_HOST`, `SERVER_USER`, `SERVER_PORT` | SSH target |
| `SERVER_SSH_KEY` | private deploy key (public half in `~ubuntu/.ssh/authorized_keys`) |

GHCR authentication uses the built-in `GITHUB_TOKEN`; no registry credential is stored.

## Day-to-day

```bash
git push origin main      # build + deploy the current commit
```

## Releases and rollback

Tag a release (builds and deploys that exact version):

```bash
git tag -a v1.0.0 -m "first production release"
git push origin v1.0.0
```

Roll back from the GitHub UI:

1. **Actions → rollback → Run workflow**
2. `tag` = the version or a full commit sha, e.g. `1.0.0` or `6437d97be2d8…`
3. `confirm` = `rollback`

The image must still exist in GHCR. Deploys keep the previous image locally and will
restore it automatically if the new container never becomes healthy.

You can also re-run an older **deploy** run — it redeploys the commit it was built from.

## Operations

| Task | Command |
| --- | --- |
| Logs | `docker compose -f /srv/atelier/docker-compose.yml logs -f web` |
| Status | `docker compose -f /srv/atelier/docker-compose.yml ps` |
| Health | `curl -s http://127.0.0.1:3000/api/health` (inside the compose network: `docker exec atelier-web node -e "...")` |
| Restart app | `docker compose -f /srv/atelier/docker-compose.yml restart web` |
| Backup uploads | `tar czf uploads-$(date +%F).tar.gz -C /srv/atelier/data uploads` |

## Certificates

`fresh-setup.sh` issues the first certificate with acme.sh (ZeroSSL) and installs it to
`/srv/atelier/certs/`. Renewal runs from root's cron (`~/.acme.sh/acme.sh --cron`) using
**webroot mode** against `/srv/atelier/acme`, which nginx serves at
`/.well-known/acme-challenge/`. No container restart, no downtime.

```bash
sudo /root/.acme.sh/acme.sh --info -d plus7.store     # webroot, reload command, paths
sudo /root/.acme.sh/acme.sh --renew -d plus7.store --force
```

Port 80 must stay reachable from the internet, otherwise HTTP-01 renewal fails.

## Adding services later (database, API)

The stack is a normal compose file. Add a service to `deploy/docker-compose.stack.yml`
and it ships with the next deploy:

```yaml
  db:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - ./data/postgres:/var/lib/postgresql/data
    networks: [atelier]

  api:
    image: ghcr.io/yao206cc/atelier-api:<tag>
    restart: unless-stopped
    env_file: .env
    networks: [atelier]
```

- Services on the `atelier` network reach each other by name (`web`, `db`, `api`).
- Keep state in a bind mount under `/srv/atelier/data/…`, never inside the image.
- Add the new secrets to `/srv/atelier/.env` (the deploy only rewrites `IMAGE`).

## Constraints

- **One web replica.** Carts, studio drafts and demo orders live in the Node process.
- **Uploads are local.** Move to object storage before scaling out.
- **No card data.** Checkout is a demo; add a payment provider before charging anyone.
