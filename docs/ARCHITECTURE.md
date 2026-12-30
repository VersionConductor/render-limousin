# Application Architecture

## 1. Overview

Limousine is a self-hosted e-commerce application built with Laravel 12, Filament 5, React 18, Inertia.js 2 and Vite 6.

The production technology baseline is:

- PHP 8.4 and Laravel 12 (`^12.0`).
- Filament 5 (`^5.10`) admin portal (`/secure/portal/management/admin`).
- React 18 and Inertia.js 2.
- Vite 6 for frontend asset building.
- Node.js 22 and Yarn Classic 1.22.22.
- MySQL 8.
- Nginx and PHP-FPM.
- Docker Compose.
- Database-backed Laravel queues.

Exact dependency versions must be read from `composer.lock` and `yarn.lock`.

## 2. High-level request flow

The expected Laravel/Inertia request flow is:

1. A browser requests a page from the web server.
2. Nginx serves static assets or forwards PHP requests to PHP-FPM.
3. Laravel routes the request to the applicable middleware and controller.
4. The backend performs validation, authorization and business operations.
5. Laravel returns an Inertia response or another appropriate HTTP response.
6. React renders the page in the browser.

Confirm this flow against the actual route and frontend setup before documenting special cases.

## 3. Main source directories

Document the actual repository structure. Common Laravel locations include:

| Location | Typical responsibility |
|---|---|
| `app/` | Backend application code |
| `bootstrap/` | Framework bootstrap |
| `config/` | Application configuration |
| `database/` | Migrations, factories and seeders |
| `resources/` | Frontend source and views |
| `routes/` | Route definitions |
| `public/` | Web document root and built assets |
| `tests/` | Automated tests |
| `docker/` | Docker-specific configuration |

The actual project may use additional or different directories.

## 4. Backend design

Inspect and document the actual controllers, models, Form Requests, policies, jobs, events, listeners and services. Explain important business flows such as product management, cart, checkout, order creation and payment processing only where implemented.

## 5. Frontend design

Inspect the Vite configuration, React entry points, Inertia page resolution, layouts, shared components and frontend state/form patterns. Add a diagram and screenshots from the actual release where useful.

## 6. Runtime services

The Docker architecture includes `caddy` (automatic HTTPS in production), `nginx` (serves `public/` assets and read-only `storage`), `app` (PHP 8.4-FPM), `worker` (Laravel database queue worker), and `db` (MySQL 8 with healthcheck). See `docker-compose.yml` for local dev and `docker-compose.prod.yml` for production.

## 7. Architectural decisions

Record significant decisions with:

- Context and problem.
- Decision.
- Alternatives considered.
- Consequences and operational impact.

Do not document planned architecture as implemented architecture.
