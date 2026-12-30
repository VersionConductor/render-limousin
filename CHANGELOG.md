# Changelog

All notable changes to the **Limousine** project will be documented in this file.

This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- `config/filament.php` so Filament path, auth guard, and password broker remain safe under `php artisan config:cache`.
- Dedicated SSLCommerz IPN route (`POST /payment/sslcommerz/ipn`, `payment.sslcommerz.ipn`) and handler returning proper HTTP JSON status codes.
- `TAX_INTERNATIONAL_ENABLED` flag in `config/tax.php` to zero-rate international/export orders by default.
- Missing `<Head title="..." />` tags on `ShopAllPage`, `OrdersSection`, `AddressesSection`, and `WishlistSection`.
- Missing placeholder keys in `.env.example` (`APP_DOMAIN`, `SSLCOMMERZ_BASE_URL`, `BKASH_*`, `STRIPE_WEBHOOK_TOLERANCE`, `SHOP_COUNTRY`, `SHOP_CURRENCY`, `TAX_*`, `TAX_INTERNATIONAL_ENABLED`).

### Changed
- Organized Filament sidebar with collapsible dropdown groups (`Order Management`, `Shop Management`, `System & Access`), icons for `Countries`, `Payment Methods`, and `Branding & Logo`, and nested `Options` / `Inventory Ledger` under `Products`.
- Updated `CountryResource` to load payment method options dynamically from `PaymentMethod` (with `PaymentOption` fallback).
- Updated `CartDrawer`, `WishlistDrawer`, `Dashboard`, `OrdersSection`, `WishlistSection`, `Orders/Show`, `OrderConfirmationPage`, `OrderItem`, and `sweetalert.js` to format prices with `formatPrice` / active currency.
- Fixed product card and list item price layouts so longer currency codes (e.g., `BDT`) do not break the card footer.

### Removed
- Deleted confirmed unused legacy models (`Color`, `ColorProduct`, `RoleUser`, `Size`, `StockMovement`) and `database/seeders/ColorProductSeeder.php`.

### Fixed
- Added `protected $appends = ['country'];` to `App\Models\Address` (with `country_code` fallback in `useAddresses.js`) so checkout payment options load properly for saved addresses.
- Updated `OrderResource` actions to record status history using the `admin` guard instead of the default `web` guard.
- Guarded empty `val_id` and already-completed transactions in `SslCommerzGateway::confirm()` and `PaymentCallbackController::sslcommerzSuccess()`.
- Fixed `.github/workflows/ci.yml` test database mismatch (`limousin` → `laravel_test`).
- Fixed `.github/workflows/deploy.yml` compose filename (`compose.prod.yaml` → `docker-compose.prod.yml`).
- Mounted `storage-data:/var/www/html/storage:ro` in `nginx` (`docker-compose.prod.yml`) and ran `php artisan storage:link` in `docker/deploy.sh`.
- Updated `EnumHelpersTest` for active `PaymentOption` values and seeded a `TaxRate` in `CheckoutAndOrderTest` (`52/52` tests passing).

---

## [0.1.0] - 2026-12-23

### Added
- Initial Limousine e-commerce application structure.
- Laravel 12 backend.
- React frontend with Inertia.js.
- Vite frontend build configuration.
- Product and category management foundation.
- Product variant structure.
- Shopping cart functionality.
- Checkout and order functionality.
- Shipping and tax calculation foundation.
- Authentication and customer functionality.
- Administrative application foundation.
- MySQL 8 database configuration.
- GitHub Actions CI workflow.
- PHP 8.4 testing environment.
- Node.js 22 frontend build environment.
- Yarn Classic dependency management.
- Docker production deployment foundation.
- Nginx configuration foundation.
- PHP-FPM configuration foundation.
- Database-backed queue configuration.
- Project documentation:
  - `README.md`
  - `HowToSetup.md`
  - `CLAUDE.md`
  - `CHANGELOG.md`

### Changed
- Configured the project for a Docker-based production deployment approach.
- Standardized frontend dependency installation using Yarn Classic.
- Configured CI to build frontend assets before running relevant tests.

### Fixed
- Corrected checkout and order test expectations for shipping, tax and total calculations.

### Notes
- This is an initial development release, not a declaration that the application is fully production-ready.
- Production deployment, domain configuration, HTTPS and VPS provisioning must be completed and verified separately.
- Features and configuration should be considered complete only when implemented and tested.

---

## Changelog Guidelines

When making future changes, add entries under `[Unreleased]`.

Use these categories:

- **Added** — New features.
- **Changed** — Changes to existing functionality.
- **Deprecated** — Features that will be removed in future releases.
- **Removed** — Removed functionality.
- **Fixed** — Bug fixes.
- **Security** — Security-related improvements or fixes.

### Release Process

When preparing a release:

1. Review all changes since the previous release.
2. Move completed entries from `[Unreleased]` into a new version section.
3. Add the release date using `YYYY-MM-DD`.
4. Create a new empty `[Unreleased]` section.
5. Update the project version where applicable.
6. Create a Git tag for the release.

### Versioning

Follow Semantic Versioning:

- **MAJOR** (`1.0.0`) — Incompatible or breaking changes.
- **MINOR** (`0.2.0`) — New backward-compatible functionality.
- **PATCH** (`0.1.1`) — Backward-compatible bug fixes.