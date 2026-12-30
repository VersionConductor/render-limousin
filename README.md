# Limousine

A Laravel 12 application with a React storefront/admin interface powered by Vite, Inertia.js, and Filament 5.

## Technology stack

- **Backend:** Laravel 12 (`^12.0`), Filament 5 (`^5.10`)
- **Frontend:** React 18, Inertia.js 2 and Vite 6
- **PHP:** 8.2+ (Docker & CI use 8.4)
- **Node.js:** 22
- **Package manager:** Yarn Classic 1.22.22
- **Database:** MySQL 8 (SQLite in-memory for PHPUnit/Pest)
- **Web server:** Nginx + Caddy (HTTPS in production)
- **Runtime:** Docker and Docker Compose
- **Background jobs:** Laravel database queue (`worker` service)

## Requirements

For local development:

- PHP 8.4 or a compatible environment
- Composer
- Node.js 22
- Yarn 1.22.22
- MySQL 8 (or Docker)

For the production deployment, you need a Linux VPS with Docker Engine and the Docker Compose plugin. A domain is only required when configuring public DNS and HTTPS.

## Quick start

1. Clone the repository.
2. Install PHP and JavaScript dependencies.
3. Create the environment file and application key.
4. Configure the database and other service credentials.
5. Run migrations and build the frontend.
6. Start the application.

See **[HowToSetup.md](HowToSetup.md)** for the complete local setup, Docker configuration, production VPS preparation, deployment, backups, security and troubleshooting instructions.

## Docker deployment

The Docker deployment is designed around these services:

| Service | Responsibility |
|---|---|
| `caddy` | Reverse proxy with automatic HTTPS (`docker-compose.prod.yml`) |
| `nginx` | Serves public assets (and `storage` symlink) and forwards PHP requests |
| `app` | Runs Laravel through PHP-FPM |
| `worker` | Processes Laravel database queue jobs |
| `db` | MySQL 8 with persistent storage |

For local development:

```bash
docker compose up -d --build
docker compose exec app yarn dev
```

For production (standalone Compose file using the GHCR image):

```bash
docker compose -f docker-compose.prod.yml up -d
```

See ` HowToSetup.md` for the full VPS setup and `.env.prod` requirements (including `MYSQL_*` and `APP_DOMAIN`).

## Important files

| File or directory | Purpose |
|---|---|
| `app/` | Laravel application code |
| `routes/` | Web, API and console routes |
| `database/` | Migrations, factories and seeders |
| `resources/` | React, Inertia and frontend source files |
| `public/` | Public entry point and static files |
| `Dockerfile` | Multi-stage production image build |
| `docker/` | Docker-specific Nginx and PHP-FPM configuration |
| `docker-compose.yml` | Application services and persistent volumes |
| `docker-compose.prod.yml` | Production restart policies and overrides |
| `docker/deploy.sh` | Container entrypoint (migrations, storage link, caches) |
| ` HowToSetup.md` | Full installation and deployment guide |

## Environment and secrets

- Never commit `.env`, database passwords, API keys, payment credentials, or secret files.
- Keep `.env.example` updated with variable names and safe placeholder values only.
- Use a unique `APP_KEY` and strong database credentials in each environment.
- Configure production payment credentials and webhook secrets separately from test credentials.
- Back up the database and uploaded files before upgrades or destructive maintenance.

## Tests and CI

Run the project's test suite with:

```bash
php artisan test
```

The CI workflow should install the locked Composer and Yarn dependencies, build the Vite assets, prepare its test database, run migrations, and execute the tests. CI should use the same supported PHP and Node major versions as the production build.

## License

See the repository's `LICENSE` file or `LICENSE-NOTE.md` for the project's licensing terms.
