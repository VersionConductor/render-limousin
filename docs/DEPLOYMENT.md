# Production Deployment Guide

This document describes the Docker-based production deployment approach. Confirm all commands and service names against the exact files shipped with the release.

## 1. Deployment architecture

The known intended services are:

| Service | Responsibility |
|---|---|
| Nginx | HTTP serving and static assets |
| Laravel app | PHP-FPM application |
| MySQL | Persistent relational database |
| Queue worker | Processes database-backed queued jobs |
| Scheduler | Runs scheduled Laravel tasks |

The actual Compose service names may differ.

## 2. Server preparation

- Use a supported Linux server.
- Install Docker Engine and the Docker Compose plugin.
- Configure a firewall.
- Point the domain to the server.
- Plan secure SSH access.
- Configure monitoring and backups.
- Use a non-root deployment account where practical.

**Verify before release:** Publish tested minimum/recommended CPU, RAM, disk and operating-system requirements.

## 3. Environment and secrets

Create `.env` from `.env.example` and configure production values. Set `APP_ENV=production`, `APP_DEBUG=false` and the real HTTPS `APP_URL`.

Use unique database credentials and protect payment, mail and other integration secrets. Follow the exact secret mechanism used by the supplied Compose files. Never bake secrets into images or commit them to source control.

## 4. Validate Compose configuration

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  config
```

Inspect the output privately because variable interpolation may reveal secrets.

## 5. Build and start

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  build

docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  up -d
```

Check status and logs:

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  ps

docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  logs --tail=100
```

## 6. Database migrations

Back up the database before applying migrations. Run migrations using the release's deployment procedure:

```bash
docker compose -f docker-compose.prod.yml exec app php artisan migrate --force
```

*(Note: `docker/deploy.sh` runs `php artisan migrate --force`, ensures `public/storage` is linked, and caches config/routes/views automatically when the `app` container starts in production.)*

## 7. Queue worker

The queue driver is `database`. The `worker` service in `docker-compose.prod.yml` runs:

```bash
php artisan queue:work --sleep=3 --tries=3 --max-time=3600
```

## 8. HTTPS and domain

TLS is terminated by the `caddy` service using `docker/caddy/Caddyfile` and `APP_DOMAIN` from `.env.prod`. Caddy automatically provisions and renews Let's Encrypt certificates and proxies traffic to `nginx:80`. Ensure ports `80` and `443` are open and DNS `A` records point to the VPS IP.

## 9. Persistent data

Identify and back up all persistent data, including:

- MySQL database volume.
- Laravel uploaded files and other persistent storage.
- Any separately mounted customer data.

Do not assume that rebuilding an image backs up data.

## 10. Backups

Create automated database and file backups. Keep copies off the production server, restrict access and periodically test restoration.

## 11. Updates

Follow [UPDATE-GUIDE.md](UPDATE-GUIDE.md). Review release notes, back up data, apply migrations and verify the application after deployment.

## 12. Dangerous commands

Do not run these on a customer production installation without explicit authorization and a verified recovery plan:

```bash
docker compose down -v
php artisan migrate:fresh
php artisan db:wipe
```

These commands can permanently delete customer data.
