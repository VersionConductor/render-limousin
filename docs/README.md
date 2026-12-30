# Limousine Documentation

This directory contains the customer, administrator, developer and server-operator documentation for Limousine, a self-hosted Laravel and React e-commerce application.

> **Release note:** This documentation pack is a project-specific starting point based on the currently known stack and deployment approach. Before publishing a commercial release, verify every feature, route, setting, database table and command against the exact release source code. Items marked **Verify before release** must not be presented as confirmed functionality until checked.

## Documentation

| Document | Audience | Purpose |
|---|---|---|
| [INSTALLATION](INSTALLATION.md) | Buyers / developers | Install the application |
| [CONFIGURATION](CONFIGURATION.md) | Store owners / administrators | Configure environment and integrations |
| [ADMIN-GUIDE](ADMIN-GUIDE.md) | Store administrators | Operate the store |
| [API-REFERENCE](API-REFERENCE.md) | Developers | Discover and document HTTP/API endpoints |
| [ARCHITECTURE](ARCHITECTURE.md) | Developers | Understand the application structure |
| [DATABASE](DATABASE.md) | Developers | Understand schema and database operations |
| [DEPLOYMENT](DEPLOYMENT.md) | Server administrators | Deploy with Docker |
| [SECURITY](SECURITY.md) | All operators | Secure the installation |
| [UPDATE-GUIDE](UPDATE-GUIDE.md) | Buyers / administrators | Apply updates safely |
| [TROUBLESHOOTING](TROUBLESHOOTING.md) | All users | Diagnose common problems |
| [FAQ](FAQ.md) | Buyers | Answers to common questions |

## Known technical baseline

The project information currently available identifies this stack:

- Laravel 12 (`^12.0`)
- Filament 5 (`^5.10`)
- PHP 8.2+ (Docker & CI use 8.4)
- React 18 with Inertia.js 2
- Vite 6
- Node.js 22
- Yarn Classic 1.22.22
- MySQL 8
- Nginx and PHP-FPM
- Docker Compose
- Database-backed Laravel queue (`QUEUE_CONNECTION=database`)

The exact installed package versions, supported server distributions, PHP extensions, admin capabilities, API routes, payment providers and database schema must be checked against the release being sold.

## Before publishing on Vibe96

1. Complete every **Verify before release** item.
2. Replace example values and placeholders with verified values.
3. Add screenshots of the actual released interface where helpful.
4. Confirm that all documented commands work from a clean installation.
5. Test installation and upgrades on a fresh test server.
6. Include the applicable project `LICENSE` and third-party notices.
7. Never include `.env`, private keys, API secrets, database dumps or customer data in the download package.
