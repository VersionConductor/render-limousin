# Configuration Guide

This document explains the main configuration areas for a Limousine installation. Exact variable names and supported options must be verified against the `.env.example` and configuration files shipped with the purchased release.

## 1. Environment file

The Laravel environment file is normally named `.env`. Start from `.env.example`:

```bash
cp .env.example .env
```

Do not commit `.env` or distribute a preconfigured file containing real credentials.

## 2. Application settings

Typical Laravel settings include:

```dotenv
APP_NAME="Limousine"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.example
APP_KEY=
```

Generate the application key using the documented installation process. Do not regenerate `APP_KEY` on an existing installation as a routine troubleshooting step; doing so can invalidate encrypted data and sessions.

## 3. Database settings

The known database engine is MySQL 8. The exact database hostname depends on the Compose service name in the supplied configuration.

Typical Laravel variables:

```dotenv
DB_CONNECTION=mysql
DB_HOST=db
DB_PORT=3306
DB_DATABASE=limousine
DB_USERNAME=limousine
DB_PASSWORD=replace-with-a-strong-unique-password
```

Use the actual service name and credentials from your Compose configuration. Do not expose MySQL's port publicly unless there is a specific, secured administrative requirement.

## 4. Queue settings

The currently known default is database-backed queues:

```dotenv
QUEUE_CONNECTION=database
```

Confirm the queue tables exist and that the queue worker service is running. See [DEPLOYMENT.md](DEPLOYMENT.md).

## 5. Mail settings

**Verify before release:** Inspect the shipped mail configuration and `.env.example`, then document the supported mail transports and exact variables here.

Use an SMTP provider or other supported mail transport. Store credentials privately and test delivery before opening the store to customers.

## 6. Payment settings

Supported payment gateways are controlled by both `.env` credentials and database records in **Admin → System & Access → Payment Methods** and **Countries**:

- **Cash on Delivery (`cod`):** `COD_ENABLED=true`
- **Stripe (`stripe`):** `STRIPE_ENABLED=true`, `STRIPE_KEY`, `STRIPE_SECRET`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_WEBHOOK_TOLERANCE=300`, `STRIPE_CURRENCY=usd`. Webhook endpoint: `POST /webhooks/stripe`.
- **SSLCommerz (`sslcommerz`):** `SSLCOMMERZ_ENABLED=true`, `SSLCOMMERZ_BASE_URL`, `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD`, `USD_BDT_RATE > 0`. Callbacks: `POST /payment/sslcommerz/success`, `POST /payment/sslcommerz/ipn`, `POST /payment/sslcommerz/fail`.
- **bKash (`bkash`):** `BKASH_ENABLED`, `BKASH_BASE_URL`, `BKASH_USERNAME`, `BKASH_PASSWORD`, `BKASH_APP_KEY`, `BKASH_APP_SECRET`, `USD_BDT_RATE > 0`. Callback: `GET /payment/bkash/callback`.
- **Nagad (`nagad`):** `NAGAD_ENABLED` (uses the SSLCommerz hosted checkout with `multi_card_name=nagad`).

Never put secret keys in React/Vite variables or browser code. Verify payment status on the server and validate webhook signatures.

## 7. Store, tax & admin panel settings

- **Filament Admin (`config/filament.php`):** `FILAMENT_PATH=secure/portal/management/admin`, `FILAMENT_AUTH_GUARD=admin`, `FILAMENT_AUTH_PASSWORD_BROKER=admins`.
- **Storefront:** `SHOP_COUNTRY=BD`, `SHOP_CURRENCY=USD`.
- **Tax (`config/tax.php`):** `TAX_ENABLED=true`, `TAX_INTERNATIONAL_ENABLED=false` (export/international orders are zero-rated by default), `TAX_DEFAULT_RATE`, `TAX_APPLY_TO_SHIPPING=false`. Active domestic rates are managed in **Order Management → Tax Rates**.
- **Branding & Countries:** Store name/logos/favicon and per-country currency, exchange rate, and allowed payment methods are managed inside the Filament admin panel.

## 8. Changing configuration

After changing Laravel configuration in a running production installation, follow the release-specific deployment procedure to clear and rebuild configuration caches and restart relevant processes.

Do not copy configuration values from another installation without reviewing them. Each customer installation must use unique secrets and credentials.
