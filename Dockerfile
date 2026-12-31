# syntax=docker/dockerfile:1

# --- Stage 1: Composer dependencies ---
FROM composer:2 AS vendor
WORKDIR /app

COPY composer.json composer.lock ./
RUN composer install \
    --no-dev \
    --no-interaction \
    --no-progress \
    --no-scripts \
    --prefer-dist \
    --optimize-autoloader \
    --ignore-platform-reqs

# --- Stage 2: Build Vite + Inertia + React assets ---
FROM node:22-alpine AS assets
WORKDIR /app

RUN apk add --no-cache \
        php84 php84-mbstring php84-openssl php84-tokenizer php84-xml \
        php84-ctype php84-curl php84-dom php84-fileinfo php84-session \
        php84-pdo php84-pdo_sqlite php84-filter php84-simplexml php84-xmlwriter \
    && ln -sf /usr/bin/php84 /usr/bin/php

COPY package.json yarn.lock* package-lock.json* ./
RUN if [ -f yarn.lock ]; then yarn install --frozen-lockfile --ignore-optional; \
    elif [ -f package-lock.json ]; then npm ci; \
    else npm install; fi

COPY . .
COPY --from=vendor /app/vendor ./vendor

# Remove cached manifests from your machine (they may list dev-only packages)
RUN rm -f bootstrap/cache/*.php \
    && (test -f .env || cp .env.example .env 2>/dev/null \
        || printf 'APP_KEY=base64:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=\nDB_CONNECTION=sqlite\nDB_DATABASE=:memory:\nSESSION_DRIVER=array\nCACHE_STORE=array\n' > .env)

ENV NODE_OPTIONS="--max-old-space-size=1024"
RUN npx vite build

# --- Stage 3: Production PHP 8.4-FPM + Nginx ---
FROM php:8.4-fpm-alpine

# mbstring and opcache settings: mbstring already ships with the base image
RUN apk add --no-cache \
        nginx gettext \
        libpng libjpeg-turbo freetype libzip icu-libs libpq \
    && apk add --no-cache --virtual .build-deps \
        $PHPIZE_DEPS libpng-dev libjpeg-turbo-dev freetype-dev \
        libzip-dev icu-dev postgresql-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j$(nproc) \
        pdo_mysql pdo_pgsql exif pcntl bcmath gd zip intl opcache \
    && apk del --no-network .build-deps \
    && rm -rf /tmp/*

WORKDIR /var/www/html

COPY app ./app
COPY bootstrap ./bootstrap
COPY config ./config
COPY database ./database
COPY public ./public
COPY resources/views ./resources/views
COPY routes ./routes
COPY storage ./storage
COPY artisan composer.json ./

COPY --from=vendor /app/vendor ./vendor
COPY --from=assets /app/public/build ./public/build

RUN rm -f bootstrap/cache/*.php public/hot \
    && mkdir -p storage/app/public storage/framework/cache/data storage/framework/sessions \
        storage/framework/views storage/logs bootstrap/cache /run/nginx \
    && chown -R www-data:www-data storage bootstrap/cache database \
    && chmod -R 775 storage bootstrap/cache database

COPY <<'EOF' /usr/local/etc/php/conf.d/zz-app.ini
opcache.enable=1
opcache.memory_consumption=64
opcache.interned_strings_buffer=8
opcache.max_accelerated_files=10000
opcache.validate_timestamps=0
upload_max_filesize=20M
post_max_size=25M
EOF

# Sized for 512 MB RAM
COPY <<'EOF' /usr/local/etc/php-fpm.d/zz-render.conf
[www]
pm = dynamic
pm.max_children = 5
pm.start_servers = 2
pm.min_spare_servers = 1
pm.max_spare_servers = 3
pm.max_requests = 500
EOF

COPY <<'EOF' /etc/nginx/http.d/default.conf.template
server {
    listen ${PORT};
    server_name _;
    root /var/www/html/public;
    index index.php;
    client_max_body_size 25M;

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml image/svg+xml;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    # Only Vite's hashed files are safe to cache forever
    location /build/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    location ~ \.php$ {
        try_files $uri =404;
        fastcgi_pass 127.0.0.1:9000;
        fastcgi_index index.php;
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
    }

    location ~ /\.(?!well-known) {
        deny all;
    }
}
EOF

COPY --chmod=755 <<'EOF' /usr/local/bin/start.sh
#!/bin/sh
set -e

export PORT="${PORT:-10000}"
envsubst '${PORT}' < /etc/nginx/http.d/default.conf.template > /etc/nginx/http.d/default.conf

cd /var/www/html
rm -f public/storage
php artisan storage:link --no-interaction
php artisan config:clear
php artisan route:cache
php artisan view:cache
php artisan migrate --force

# Artisan ran as root: give the files back to PHP-FPM
chown -R www-data:www-data storage bootstrap/cache database

php-fpm -D
exec nginx -g 'daemon off;'
EOF

EXPOSE 10000
CMD ["/usr/local/bin/start.sh"]