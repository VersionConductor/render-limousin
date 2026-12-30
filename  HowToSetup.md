# Complete Render Production Setup Guide

This guide covers the complete setup for your **Laravel + React (Inertia)** application using **PHP 8.4-FPM**, **Node 22**, **Nginx**, **MySQL**, **Queue Worker**, **Caddy (Automatic HTTPS)**, and **GitHub Actions CI/CD**.

---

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
-- After successfully uploaded to render
- 1. Set this env to render environment
```
DB_CONNECTION=mysql
DB_HOST=aivencloud.com
DB_PORT=12345
DB_DATABASE=defaultdb
DB_USERNAME=avnadmin
DB_PASSWORD=your-database-password
```

- 2. And update the env
```
SESSION_DRIVER=database
CACHE_STORE=database
```
- 3. Set filesystem disk to public
```
FILESYSTEM_DISK=public
```