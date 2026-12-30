# Installation Guide

This guide is for customers installing their purchased Limousine source code on their own server.

## 1. Before you begin

The application stack is Laravel 12, Filament 5, PHP 8.4, React 18, Inertia.js 2, Vite 6, MySQL 8, Nginx, Caddy (production HTTPS) and Docker Compose.

**Recommended installation path:** Docker Compose, using the `Dockerfile`, `docker-compose.yml` and `docker-compose.prod.yml` supplied with the release.

**Verify before release:** Confirm the final supported operating systems, CPU architecture, minimum RAM, disk space, Docker Engine version, Docker Compose version, required PHP extensions and any external services. Publish tested minimum and recommended server specifications here.

## 2. What the customer needs

- A Linux VPS or server supported by the product release.
- SSH access and permission to run Docker.
- A domain name pointed to the server.
- Docker Engine and the Docker Compose plugin.
- The Limousine release archive.
- Credentials for any integrations the customer chooses to enable.

Do not install on a production server until you have a working backup plan.

## 3. Prepare the server

Install Docker Engine and the Docker Compose plugin using the official instructions for your Linux distribution. Confirm they work:

```bash
docker --version
docker compose version
```

Create a directory for the application and upload/extract the release archive:

```bash
sudo mkdir -p /opt/limousine
sudo chown "$USER":"$USER" /opt/limousine
cd /opt/limousine
```

Extract the archive using the command appropriate to its format. Do not overwrite an existing production installation without taking a backup first.

## 4. Configure the environment

Create the production environment file from the supplied example:

```bash
cp .env.example .env
```

Edit `.env` and set the production values. At minimum, review:

- `APP_NAME`
- `APP_ENV=production`
- `APP_DEBUG=false`
- `APP_URL`
- `APP_KEY`
- Database connection values
- Mail settings
- Payment settings, if the released application uses a payment integration

Use strong, unique credentials. Do not reuse example passwords. See [CONFIGURATION.md](CONFIGURATION.md).

**Important:** Keep secrets out of Git, screenshots, support messages and publicly accessible directories. Follow the exact secret handling documented by the supplied Compose files.

## 5. Review Docker Compose configuration

Read the supplied `docker-compose.yml` and `docker-compose.prod.yml` before starting the application. Confirm that:

- Only the intended web ports are published.
- MySQL and PHP-FPM are not exposed publicly.
- Persistent volumes are configured for database data and application uploads.
- Production secrets are not unnecessarily passed to unrelated containers.
- Service names and environment variables match the application configuration.

Validate the merged configuration:

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  config
```

Do not paste the output publicly if it contains interpolated secrets.

## 6. Build and start

Use the release's documented deployment script if one is supplied and has been reviewed for your environment. Otherwise, the general Compose build/start commands are:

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

Check service status and logs:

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

**Verify before release:** Confirm the exact first-install migration, storage initialization, application-key generation and admin-user creation procedure for the shipped release. Do not invent or assume an administrator email/password.

## 7. Configure HTTPS

Point the domain's DNS records to the server and configure a trusted TLS certificate. The supplied Nginx configuration must be checked to determine whether TLS terminates inside the application stack or at an external reverse proxy.

Do not collect customer credentials or payment details over plain HTTP.

## 8. Verify the installation

- Open the configured `APP_URL`.
- Confirm the storefront loads.
- Confirm administrator access using the documented account creation process.
- Test a non-production order/payment flow where applicable.
- Test email delivery if configured.
- Confirm uploaded files persist after container recreation.
- Confirm queue and scheduled tasks operate if the application uses them.
- Confirm backups can be restored.

## 9. Important warnings

Never run these commands on a live installation unless you fully understand the consequences and have explicit authorization and verified backups:

```bash
php artisan migrate:fresh
php artisan db:wipe
docker compose down -v
```

`docker compose down -v` can delete persistent volumes, including the database volume.

## 10. Support information

When requesting support, provide the Limousine version, server operating system, Docker and Compose versions, relevant redacted logs and the steps that reproduce the issue. Never send `.env` files, passwords, API keys, private keys or customer data.
