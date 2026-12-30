# CLAUDE.md

# Limousine – Project Instructions for Claude Code

## 1. Project Overview

Limousine is an e-commerce web application built with Laravel 13, React, Inertia.js and Vite.

The application includes customer-facing storefront functionality and administrative functionality for managing products, categories, orders, customers and other e-commerce operations.

Claude must understand the existing application before making changes. Always preserve the established architecture and coding conventions.

### Main Technology Stack

| Technology | Version / Usage |
|---|---|
| PHP | 8.4 |
| Laravel | 13 |
| React | Existing project version |
| Inertia.js | Existing project version |
| Vite | Frontend build tool |
| Node.js | 22 |
| Yarn | Classic 1.22.22 |
| MySQL | 8 |
| PHP-FPM | Application runtime |
| Nginx | Web server |
| Docker | Production deployment |
| Docker Compose | Container orchestration |

Do not upgrade framework or dependency versions unless explicitly requested.

---

## 2. General Development Rules

Follow these rules for every task:

1. Inspect existing files before modifying them.
2. Understand the current implementation and dependencies before proposing changes.
3. Reuse existing components, services, models, hooks and utilities whenever possible.
4. Follow existing naming conventions and directory structures.
5. Avoid unnecessary dependencies and packages.
6. Avoid duplicating existing functionality.
7. Write clean, maintainable and production-ready code.
8. Do not introduce breaking changes without explaining their impact.
9. Do not remove existing functionality unless explicitly requested.
10. Do not modify unrelated files.
11. Explain important architectural decisions.
12. Verify changes with relevant tests and build commands.

Do not assume a file, class, method, component, migration or database column exists. Inspect the project first.

When requirements are unclear, ask for clarification rather than making assumptions that could damage existing functionality.

---

## 3. Laravel Backend Standards

### Architecture

Use Laravel's established architecture and conventions.

- Controllers should handle HTTP requests and responses.
- Models should represent database entities and relationships.
- Form Requests should handle complex request validation.
- Policies and Gates should handle authorization.
- Services or Actions should contain reusable business logic when appropriate.
- API Resources should be used where structured API responses are needed.
- Jobs should handle asynchronous operations.
- Events and Listeners should be used for appropriate application events.

Do not move all business logic into controllers.

Do not introduce repositories or additional architectural layers without a clear benefit.

### Controllers

- Keep controllers focused.
- Validate incoming data.
- Enforce authorization.
- Use dependency injection where appropriate.
- Avoid large controller methods.
- Return the correct Inertia response, redirect or JSON response.

### Models

- Define relationships explicitly.
- Use appropriate casts.
- Protect mass assignment with `$fillable` or `$guarded`.
- Use scopes for reusable queries.
- Avoid unnecessary database queries.
- Use eager loading to prevent N+1 queries.

### Validation

- Validate all user-submitted data on the server.
- Never rely exclusively on frontend validation.
- Use Form Request classes for complex validation.
- Return clear validation messages.

### Database Transactions

Use database transactions for operations involving multiple related database changes.

Examples include:

- Checkout.
- Order creation.
- Inventory updates.
- Payment-related database operations.
- Refund processing.

Do not assume that a payment succeeded because a customer returned to a success page. Verify payment status through the payment provider's trusted response or webhook.

---

## 4. Database and Migration Rules

MySQL 8 is the primary database.

Before creating or modifying migrations:

1. Inspect the existing migrations.
2. Inspect the relevant models and relationships.
3. Understand the current database structure.
4. Check whether existing records depend on the affected columns.
5. Consider foreign keys, indexes, unique constraints and nullable values.

### Migration Rules

- Never modify migrations that have already been deployed unless explicitly instructed.
- Create new migrations for schema changes.
- Use foreign keys where appropriate.
- Add indexes for frequently queried columns.
- Use appropriate decimal precision for monetary values.
- Avoid floating-point types for money.
- Use timestamps where appropriate.
- Consider rollback behavior.
- Never use `migrate:fresh` or destructive database commands in production.

### Data Integrity

Maintain consistency between:

- Products and categories.
- Products and variants.
- Inventory and orders.
- Customers and orders.
- Payments and orders.
- Order items and products.

Use transactions and database constraints where appropriate.

Do not silently change existing database relationships or product structures.

---

## 5. React and Inertia.js Standards

Use the existing React and Inertia.js architecture.

Before creating a frontend component, inspect the existing component structure and identify reusable components.

### React

- Use functional components.
- Use React hooks appropriately.
- Avoid unnecessary state.
- Keep components focused.
- Extract reusable UI where appropriate.
- Avoid unnecessary `useEffect`.
- Handle loading, empty and error states.
- Use stable keys when rendering lists.

### Inertia.js

- Follow the existing Inertia page and navigation patterns.
- Use the project's existing form-handling approach.
- Preserve server-side validation behavior.
- Use shared props where appropriate.
- Avoid introducing a separate frontend routing system unless explicitly requested.

### Frontend Quality

- Maintain responsive layouts.
- Support mobile, tablet and desktop screens.
- Keep accessibility in mind.
- Use semantic HTML.
- Provide useful form validation feedback.
- Avoid unnecessary frontend dependencies.

Do not replace the existing UI framework or component library without permission.

---

## 6. E-commerce Business Rules

The application is an e-commerce system. Changes must preserve business and financial data integrity.

### Products

- Follow the existing product and variant structure.
- Do not redesign the product schema without reviewing its dependencies.
- Preserve SKU and slug uniqueness.
- Validate product prices and inventory.
- Handle unavailable and disabled products correctly.

### Categories

- Follow the existing category relationships.
- Preserve category hierarchy and slug conventions.
- Prevent invalid category relationships.

### Cart and Checkout

- Recalculate prices on the server.
- Never trust prices submitted by the browser.
- Validate product availability and inventory.
- Calculate shipping and taxes using the existing application rules.
- Prevent duplicate or inconsistent order creation.
- Use database transactions when creating orders.

### Orders

- Preserve order history.
- Use appropriate order status transitions.
- Prevent unauthorized access to other customers' orders.
- Maintain accurate order totals.
- Preserve order item snapshots where the existing design supports them.

### Payments

- Never store raw card information.
- Never expose payment secret keys in frontend code.
- Verify webhook signatures.
- Make webhook processing idempotent.
- Validate payment amounts and currency.
- Do not mark an order as paid based only on frontend confirmation.

Never use live payment credentials in local tests.

---

## 7. Authentication and Security

Security is mandatory.

- Use Laravel authentication mechanisms.
- Enforce authorization on the backend.
- Validate all incoming requests.
- Prevent mass-assignment vulnerabilities.
- Prevent SQL injection through safe query construction.
- Escape user-generated output appropriately.
- Protect sensitive endpoints.
- Apply rate limiting where appropriate.
- Do not expose private customer information.
- Never commit credentials or secrets.
- Never disable CSRF protection to fix application errors.

For production:

```dotenv
APP_ENV=production
APP_DEBUG=false
```

Never expose `.env`, database credentials, payment secrets or application keys.

---

## 8. Testing Requirements

Write tests for new business functionality and important bug fixes.

Use the existing PHPUnit/Pest setup. Inspect the repository before choosing a testing style.

### Test Categories

- Feature tests for HTTP behavior.
- Unit tests for isolated business logic.
- Authentication and authorization tests.
- Checkout and order tests.
- Payment and webhook tests.
- Validation tests.
- Inventory tests.

### Testing Rules

- Use isolated test data.
- Do not depend on production data.
- Do not use real payment transactions in automated tests.
- Test successful and unsuccessful scenarios.
- Test authorization boundaries.
- Keep tests independent and repeatable.

Run the relevant tests:

```bash
php artisan test
```

Run a specific test:

```bash
php artisan test --filter=CheckoutAndOrderTest
```

Do not claim tests passed unless they were actually executed and passed.

---

## 9. Frontend Dependencies and Build

This project uses Yarn Classic 1.22.22.

Use:

```bash
corepack enable
corepack prepare yarn@1.22.22 --activate
yarn install --frozen-lockfile
```

Build production frontend assets:

```bash
yarn build
```

Start the Vite development server:

```bash
yarn dev
```

Do not use npm commands for dependency installation unless explicitly requested.

Do not replace `yarn.lock` with `package-lock.json`.

Do not run `yarn install` with options from Yarn Berry such as `--immutable`.

Keep `package.json` and `yarn.lock` synchronized.

---

## 10. Docker and Production Deployment

The production deployment architecture uses Docker Compose.

### Services

| Service | Responsibility |
|---|---|
| app | Laravel PHP-FPM |
| nginx | Web server |
| db | MySQL 8 |
| queue | Laravel database queue worker |
| scheduler | Laravel scheduled tasks |

### Docker Configuration

Important files:

```text
Dockerfile
.dockerignore
docker-compose.yml
docker-compose.prod.yml
docker/
├── nginx/
│   └── default.conf
└── php/
    └── www.conf
```

Use PHP 8.4, Node 22 and Yarn Classic 1.22.22.

### Docker Rules

- Do not copy `.env` into Docker images.
- Do not expose MySQL publicly.
- Do not expose PHP-FPM publicly.
- Use persistent volumes for MySQL and Laravel storage.
- Run application processes with appropriate non-root permissions.
- Keep production secrets outside Git.
- Do not run migrations during Docker image builds.
- Do not delete persistent volumes during deployment.
- Ensure Nginx can access public uploaded files.
- Keep queue and scheduler services running independently.

### Deployment Commands

Validate configuration:

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  config
```

Build images:

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  build
```

Start services:

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  up -d
```

Inspect services:

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  ps
```

Inspect logs:

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  logs -f
```

Use the root `deploy.sh` as the primary deployment entry point after reviewing its implementation.

### Production Safety

Never execute these commands in production without explicit authorization and a verified backup:

```bash
php artisan migrate:fresh
php artisan db:wipe
docker compose down -v
```

Never overwrite production environment variables or regenerate `APP_KEY` during a routine deployment.

---

## 11. Queue and Scheduler

The application's default queue driver is:

```dotenv
QUEUE_CONNECTION=database
```

The queue worker should use:

```bash
php artisan queue:work database --sleep=3 --tries=3 --timeout=90
```

The scheduler should use:

```bash
php artisan schedule:work
```

Ensure the required queue migrations exist.

When deploying new application code, restart queue workers gracefully:

```bash
php artisan queue:restart
```

Do not introduce Supervisor unless the deployment architecture specifically requires it.

---

## 12. Environment and Configuration Management

- `.env` contains environment-specific secrets.
- `.env.example` documents required variable names and safe defaults.
- Never commit real credentials.
- Never place secrets in frontend environment variables.
- Keep local, testing and production environments separate.
- Preserve existing configuration conventions.

When adding a new environment variable:

1. Add it to `.env.example` with a safe placeholder.
2. Read it through Laravel configuration.
3. Document its purpose.
4. Ensure the application behaves correctly when it is missing or invalid.

Do not access environment variables directly throughout application code when configuration files should be used.

---

## 13. Documentation Standards

Keep project documentation accurate.

Important documentation files:

- `README.md`
- `HowToSetup.md`
- `CLAUDE.md`
- `CHANGELOG.md`
- `LICENSE-NOTE.md`

When changing architecture, dependencies, environment variables, deployment or setup procedures, update the relevant documentation.

Do not claim that a feature or deployment step is complete unless it has been implemented and verified.

---

## 14. Git and Change Management

- Follow the existing Git branch strategy.
- Do not force-push or rewrite shared Git history without permission.
- Do not commit `.env`, secrets, generated credentials or local database dumps.
- Do not automatically create commits unless asked.
- Keep changes focused on the requested task.
- Review the final diff before finishing.

Useful commands:

```bash
git status
git diff
git diff --check
```

---

## 15. Claude Code Working Procedure

For every substantial task, follow this workflow:

### Step 1: Inspect

Read the relevant files, models, migrations, routes, components and tests.

### Step 2: Understand

Identify existing behavior, dependencies, business rules and possible side effects.

### Step 3: Plan

Briefly explain the files that need to change and why.

For small, straightforward tasks, avoid unnecessary planning overhead.

### Step 4: Implement

Make the smallest appropriate change that solves the problem.

Follow the established architecture and coding standards.

### Step 5: Verify

Run relevant tests, static checks and frontend builds when appropriate.

### Step 6: Report

Summarize:

- What changed.
- Which files were modified.
- Which tests or checks were executed.
- Whether they passed.
- Any remaining risks or manual steps.

Do not hide errors or claim successful verification when commands have not been run.

---

## 16. Critical Instructions

These rules take priority over convenience:

1. Never delete or reset production data.
2. Never run destructive database commands without explicit approval.
3. Never expose secrets or credentials.
4. Never replace the project's architecture without approval.
5. Never modify unrelated files unnecessarily.
6. Never silently change business calculations.
7. Never trust frontend prices or payment status.
8. Never remove tests to make a build pass.
9. Never claim unverified results.
10. Always inspect existing implementation before changing it.

**Primary objective:** Maintain a secure, reliable, maintainable and production-ready Laravel + React e-commerce application while preserving existing functionality and business rules.