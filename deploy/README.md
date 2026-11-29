# Deploying Atelier

One compose stack on the server: **nginx** (TLS, static caching) + **web** (Next.js standalone).
GitHub Actions builds the image, pushes it to Tencent TCR, and runs `docker compose up -d`
over SSH. Nothing is built on the server.

```
GitHub push → build image → push to sgccr.ccs.tencentyun.com/atelier/atelier-repository
            → ssh → docker compose pull web && up -d → healthcheck → done
```

## What lives on the server

```
/srv/atelier/
├── docker-compose.yml        nginx + web (written by the workflow)
├── nginx/default.conf        vhost (written by the workflow, mounted read-only)
├── certs/fullchain.pem       TLS material (kept across deploys)
├── certs/key.pem
├── acme/                     ACME webroot for renewals
├── data/uploads/             user uploads (bind mount)
└── .env                      SITE_URL, IMAGE, NGINX_IMAGE
```

## First deployment

1. **GitHub secrets** (Settings → Secrets and variables → Actions):

   | Secret | Value |
   | --- | --- |
   | `SERVER_HOST` | server IP / host |
   | `SERVER_USER` | `ubuntu` (non-root, in the docker group) |
   | `SERVER_PORT` | `22` |
   | `SERVER_SSH_KEY` | private deploy key |
   | `REGISTRY_USERNAME` | TCR username |
   | `REGISTRY_PASSWORD` | TCR password |

   Optional variables: `REGISTRY`, `IMAGE_NAME`, `SITE_URL`. Defaults:
   `sgccr.ccs.tencentyun.com`, `atelier/atelier-repository`, `https://plus7.store`.

2. **Server setup** (once): removes whatever owns 80/443, installs acme.sh, issues a
   fresh certificate into `/srv/atelier/certs`, and creates the directories and `.env`.

   ```bash
   scp deploy/fresh-setup.sh deploy/docker-compose.stack.yml deploy/nginx.container.conf \
       ubuntu@<server>:/tmp/
   ssh ubuntu@<server> 'bash /tmp/fresh-setup.sh plus7.store you@example.com zerossl'
   ```

3. **Deploy**: `git push origin main`.

## Every deployment after that

```bash
git push origin main
```

The workflow pulls the new image, restarts only `web` (nginx restarts only when its
vhost changed), waits for the container to become `healthy`, and rolls back to the
previous image if it does not.

## Operations

| Task | Command |
| --- | --- |
| Logs | `docker compose -f /srv/atelier/docker-compose.yml logs -f web` |
| Status | `docker ps --format 'table {{.Names}}\t{{.Status}}'` |
| Restart app | `docker compose -f /srv/atelier/docker-compose.yml restart web` |
| Backup uploads | `tar czf uploads-$(date +%F).tar.gz -C /srv/atelier/data uploads` |
| Rollback | re-run the previous successful workflow, or set `IMAGE=<old sha>` in `.env` and `docker compose up -d` |

## Certificates

`fresh-setup.sh` issues the certificate with acme.sh (ZeroSSL by default) and installs it to
`/srv/atelier/certs/{fullchain.pem,key.pem}`. Renewal is scheduled by acme.sh itself, using
`--pre-hook`/`--post-hook` to stop and start `atelier-nginx` around the HTTP-01 challenge.

```bash
acme.sh --info -d plus7.store        # webroot, hooks, paths
acme.sh --renew -d plus7.store --force
```

Port 80 must stay reachable from the internet or renewals will fail.

## Constraints

- **One replica.** Carts, studio drafts and demo orders live in the Node process.
- **Uploads are local.** Move to object storage before scaling out.
- **No card data.** Checkout is a demo; add a payment provider before charging anyone.
