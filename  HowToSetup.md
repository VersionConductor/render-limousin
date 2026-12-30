<<<<<<< HEAD
# Complete Local & VPS Production Setup Guide
=======
# Complete Render Production Setup Guide
>>>>>>> setup/workflow

This guide covers the complete setup for your **Laravel + React (Inertia)** application using **PHP 8.4-FPM**, **Node 22**, **Nginx**, **MySQL**, **Queue Worker**, **Caddy (Automatic HTTPS)**, and **GitHub Actions CI/CD**.

---

<<<<<<< HEAD
## 1. Local Development Setup

1. Make `docker/deploy.sh` executable:
   ```bash
   chmod +x docker/deploy.sh
   ```
2. Build and start all local containers (`app`, `worker`, `nginx`, `db`):
   ```bash
   docker compose up -d --build
   ```
   *(MySQL is mapped to host port `3307` so it does not conflict with XAMPP on `3306`.)*
3. Start the Vite dev server for React hot-reloading:
   ```bash
   docker compose exec app yarn dev
   ```
4. Open **`http://localhost:8000`** in your browser.

---

## 2. VPS Production Prerequisites

Before deploying to production, ensure you have:
- A VPS running **Ubuntu 22.04 / 24.04** with SSH access.
- A **domain name** with an **A Record** pointing to your VPS public IP address (with ports `80` and `443` open in your cloud provider's network settings).
- Your code pushed to a **GitHub repository**.

---

## 3. Install Docker & Docker Compose on VPS

SSH into your VPS:
```bash
ssh root@YOUR_VPS_IP
```

Install Docker and Docker Compose using the official script:
```bash
curl -fsSL https://docker.com | sh
```

Verify the installation:
```bash
docker --version
docker compose version
```

*(Optional)* If using a non-root user (such as `ubuntu`), add them to the `docker` group:
```bash
sudo usermod -aG docker $USER
newgrp docker
```

---

## 4. Set Up SSH Keys for GitHub Actions

On your **VPS**, generate an SSH deploy key so GitHub Actions can connect and deploy updates:
```bash
ssh-keygen -t ed25519 -C "github-actions-deploy" -f ~/.ssh/github_deploy -N ""
```

Authorize the public key:
```bash
cat ~/.ssh/github_deploy.pub >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
```

Print and copy the entire **private key** (including `-----BEGIN...` and `-----END...`):
```bash
cat ~/.ssh/github_deploy
```

---

## 5. Configure GitHub Repository Secrets

In your GitHub repository, navigate to **Settings → Secrets and variables → Actions → New repository secret**, and add these three secrets:

| Secret Name | Value |
| :--- | :--- |
| `VPS_HOST` | Your VPS public IP address (e.g., `203.0.113.10`) |
| `VPS_USER` | Your VPS SSH username (e.g., `root` or `ubuntu`) |
| `VPS_SSH_KEY` | The private key copied from `~/.ssh/github_deploy` |

Also go to **Settings → Actions → General → Workflow permissions**, select **Read and write permissions**, and click **Save** so GitHub Actions can push images to GitHub Container Registry (`ghcr.io`).

---

## 6. Configure Production Environment (`.env.prod`) on VPS

All sensitive credentials—including **Database**, **Stripe**, and **Mail/SMTP** keys—are stored directly on your VPS in `/var/www/my-laravel-app/.env.prod`. Because `docker-compose.prod.yml` mounts `.env.prod` into both `app` and `worker`, queued emails and Stripe webhooks share the exact same environment.

On your **VPS**, create the project directory and `.env.prod`:
```bash
mkdir -p /var/www/my-laravel-app
nano /var/www/my-laravel-app/.env.prod
```

Paste the following and replace the placeholder values:
```env
# --- Core Application ---
APP_NAME="MyLaravelApp"
APP_ENV=production
APP_KEY=base64:PASTE_YOUR_GENERATED_KEY_HERE
APP_DEBUG=false
APP_DOMAIN=yourdomain.com
APP_URL=https://yourdomain.com

LOG_CHANNEL=stack
LOG_LEVEL=error

# --- Database ---
DB_CONNECTION=mysql
DB_HOST=db
DB_PORT=3306
DB_DATABASE=laravel_prod
DB_USERNAME=laravel_user
DB_PASSWORD=CHANGE_THIS_STRONG_DB_PASSWORD

MYSQL_DATABASE=laravel_prod
MYSQL_USER=laravel_user
MYSQL_PASSWORD=CHANGE_THIS_STRONG_DB_PASSWORD
MYSQL_ROOT_PASSWORD=CHANGE_THIS_STRONG_ROOT_PASSWORD

# --- Queue, Session & Cache ---
QUEUE_CONNECTION=database
SESSION_DRIVER=database
CACHE_STORE=database

# --- Filament Admin Portal ---
FILAMENT_PATH=secure/portal/management/admin
FILAMENT_AUTH_GUARD=admin
FILAMENT_AUTH_PASSWORD_BROKER=admins

# --- Storefront & Tax ---
SHOP_COUNTRY=BD
SHOP_CURRENCY=USD
TAX_ENABLED=true
TAX_INTERNATIONAL_ENABLED=false
TAX_DEFAULT_RATE=0
TAX_APPLY_TO_SHIPPING=false

# --- Stripe Payments ---
STRIPE_ENABLED=true
STRIPE_KEY=pk_live_YOUR_STRIPE_PUBLISHABLE_KEY
STRIPE_SECRET=sk_live_YOUR_STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET=whsec_YOUR_STRIPE_WEBHOOK_SECRET
STRIPE_WEBHOOK_TOLERANCE=300
STRIPE_CURRENCY=usd

# --- Local Payments (Bangladesh) ---
USD_BDT_RATE=125.13
COD_ENABLED=true
SSLCOMMERZ_ENABLED=false
SSLCOMMERZ_BASE_URL=https://securepay.sslcommerz.com
SSLCOMMERZ_STORE_ID=
SSLCOMMERZ_STORE_PASSWORD=
BKASH_ENABLED=false
BKASH_BASE_URL=https://tokenized.pay.bka.sh/v1.2.0-beta/tokenized/checkout
BKASH_USERNAME=
BKASH_PASSWORD=
BKASH_APP_KEY=
BKASH_APP_SECRET=
NAGAD_ENABLED=false

# --- Email / SMTP Configuration ---
MAIL_MAILER=smtp
MAIL_HOST=mailprovider.com
MAIL_PORT=587
MAIL_USERNAME=your_smtp_username
MAIL_PASSWORD=your_smtp_password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS="noreply@yourdomain.com"
MAIL_FROM_NAME="${APP_NAME}"
```

> **Handling `STRIPE_KEY` in React (Frontend):**
> Vite bakes `VITE_*` variables into JavaScript bundles during `yarn build` inside GitHub Actions, not at runtime on the VPS.
> - **Recommended:** Share `config('services.stripe.key')` via Inertia's `HandleInertiaRequests` middleware so updating `STRIPE_KEY` in `.env.prod` takes effect without rebuilding the image.
> - **If using `import.meta.env.VITE_STRIPE_KEY`:** Add `VITE_STRIPE_KEY` as a GitHub Action Secret and pass it as a build `arg` in `Dockerfile` and `.github/workflows/deploy.yml`.

> **Generate an `APP_KEY` locally:**
> ```bash
> docker compose exec app php artisan key:generate --show
> ```

Save and close the file (`Ctrl + O`, `Enter`, `Ctrl + X`).

---

## 7. Deploy to Production

1. Commit all Docker files and push to your `main` branch:
   ```bash
   git add .
   git commit -m "Add Docker and GitHub Actions deployment setup"
   git push origin main
   ```
2. Open the **Actions** tab on GitHub to monitor the workflow:
   - **`build-and-push`:** Compiles React/Vite assets with Node 22, installs production Composer dependencies, and pushes the PHP 8.4 image to `ghcr.io`.
   - **`deploy`:** Copies `docker-compose.prod.yml`, `docker/nginx/default.conf`, and `docker/caddy/Caddyfile` to `/var/www/my-laravel-app`, pulls the new image, and starts `caddy`, `nginx`, `app`, `worker`, and `db`.
3. Open **`https://yourdomain.com`** in your browser. Caddy will automatically provision your Let's Encrypt SSL certificate.
4. In your **Stripe Dashboard → Developers → Webhooks**, set your production endpoint URL to:
   ```text
   https://yourdomain.com/webhooks/stripe
   ```
   *(Copy the signing secret into `STRIPE_WEBHOOK_SECRET` inside `.env.prod`.)*
5. If using **SSLCommerz**, configure the IPN URL to:
   ```text
   https://yourdomain.com/payment/sslcommerz/ipn
   ```

---

## 8. Updating `.env.prod` After Deployment

Whenever you change values in `.env.prod` on your VPS (such as Stripe keys or SMTP credentials), recreate `app` and `worker` so `docker/deploy.sh` re-caches Laravel's configuration:
```bash
cd /var/www/my-laravel-app
docker compose -f docker-compose.prod.yml up -d --force-recreate app worker
```

---

## 9. Useful VPS Maintenance Commands

Run these inside `/var/www/my-laravel-app` on your VPS:

- **Check container status:**
  ```bash
  docker compose -f docker-compose.prod.yml ps
  ```
- **View live logs:**
  ```bash
  docker compose -f docker-compose.prod.yml logs -f
  docker compose -f docker-compose.prod.yml logs -f app
  docker compose -f docker-compose.prod.yml logs -f worker
  docker compose -f docker-compose.prod.yml logs -f caddy
  ```
- **Run Artisan commands:**
  ```bash
  docker compose -f docker-compose.prod.yml exec app php artisan migrate:status
  docker compose -f docker-compose.prod.yml exec app php artisan queue:failed
  ```
- **Create a database backup:**
  ```bash
  docker compose -f docker-compose.prod.yml exec db sh -c 'mysqldump -u root -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' > backup_$(date +%F).sql
  ```

---

## 10. Troubleshooting

- **SSL Certificate Not Issuing:**
  - Verify your domain's DNS `A` record points to your VPS IP (`ping yourdomain.com`).
  - Inspect Caddy logs: `docker compose -f docker-compose.prod.yml logs caddy`.
  - If using **Cloudflare**, set **SSL/TLS → Overview** to **Full (strict)**.
- **Queued Emails Not Sending:**
  - Check the queue worker logs: `docker compose -f docker-compose.prod.yml logs -f worker`.
  - Confirm `QUEUE_CONNECTION=database` and your `MAIL_*` settings in `.env.prod`.
- **502 Bad Gateway:**
  - The `app` container may still be running migrations on first boot. Check with `docker compose -f docker-compose.prod.yml logs -f app`.
=======
## 1. VPS Production Prerequisites
- set this env to render environment variables

```
APP_KEY=base64:YOUR_GENERATED_KEY_HERE
APP_ENV=production
APP_DEBUG=false
SESSION_DRIVER=file
CACHE_STORE=file
QUEUE_CONNECTION=sync

```
---

## 2. Docker file setup
```
# --- Stage 1: Build Vite + Inertia + React Assets ---
FROM node:22-alpine AS assets
WORKDIR /app

COPY package.json yarn.lock* package-lock.json* ./
RUN if [ -f yarn.lock ]; then yarn install --frozen-lockfile; \
    elif [ -f package-lock.json ]; then npm ci; \
    else npm install; fi

# Copy full repo so vite.config, tsconfig, tailwind, and resources all resolve
COPY . .
RUN if [ -f yarn.lock ]; then yarn build; else npm run build; fi

# --- Stage 2: Production PHP 8.4-FPM + Nginx ---
FROM php:8.4-fpm-alpine

# Install Nginx, gettext (for envsubst), and required PHP extensions
RUN apk add --no-cache \
    nginx gettext git curl unzip zip \
    libpng-dev libjpeg-turbo-dev freetype-dev \
    oniguruma-dev libxml2-dev libzip-dev icu-dev postgresql-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install pdo_mysql pdo_pgsql mbstring exif pcntl bcmath gd zip intl opcache

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer
WORKDIR /var/www/html

# Copy application code and built Vite assets
COPY . .
COPY --from=assets /app/public/build ./public/build

# Install production Composer dependencies and set permissions
RUN mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache /run/nginx \
    && composer install --no-dev --no-interaction --optimize-autoloader \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

# Create Nginx template using ${PORT} so Render's port scanner always connects
RUN printf 'server {\n\
    listen ${PORT};\n\
    server_name _;\n\
    root /var/www/html/public;\n\
    index index.php index.html;\n\
    client_max_body_size 50M;\n\n\
    location / {\n\
        try_files $uri $uri/ /index.php?$query_string;\n\
    }\n\n\
    location ~ \\.php$ {\n\
        fastcgi_pass 127.0.0.1:9000;\n\
        fastcgi_index index.php;\n\
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;\n\
        include fastcgi_params;\n\
    }\n\n\
    location ~ /\\.(?!well-known).* {\n\
        deny all;\n\
    }\n\
}\n' > /etc/nginx/http.d/default.conf.template

EXPOSE 10000

# Inject Render's $PORT into Nginx, start PHP-FPM, run non-blocking Laravel tasks, and start Nginx
CMD sh -c "export PORT=\${PORT:-10000} && envsubst '\${PORT}' < /etc/nginx/http.d/default.conf.template > /etc/nginx/http.d/default.conf && php-fpm -D && rm -f public/storage && php artisan storage:link --no-interaction || true && php artisan config:clear && php artisan route:cache && php artisan view:cache && (php artisan migrate --force || true) && nginx -g 'daemon off;'"
```

## 3. Add a Root 
- **.dockerignore**
```
/vendor
/node_modules
/public/build
/public/hot
.env
.env.*
.git
.github
storage/*.key
```

---
## 4. Two Required Laravel Edits for Secure https:// URLs

- 1 bootstrap/app.php — Trust Render's HTTPS reverse proxy headers:
```
->withMiddleware(function (Middleware $middleware) {
    $middleware->trustProxies(at: '*');
})
```

- 2 app/Providers/AppServiceProvider.php
Authorize the public key:
```
use Illuminate\Support\Facades\URL;

public function boot(): void
{
    if ($this->app->environment('production')) {
        URL::forceScheme('https');
    }
}

```
>>>>>>> setup/workflow
