# --- Stage 1: Install Composer Dependencies First ---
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

# --- Stage 2: Build Vite + Inertia + React Assets (Includes PHP CLI for Laravel Wayfinder) ---
FROM node:22-alpine AS assets
WORKDIR /app

# Install minimal PHP 8.4 CLI so Vite plugins (like @laravel/vite-plugin-wayfinder) can run artisan commands
RUN apk add --no-cache php84 php84-mbstring php84-openssl php84-tokenizer php84-xml php84-ctype php84-json php84-dom php84-fileinfo \
    && ln -sf /usr/bin/php84 /usr/bin/php

COPY package.json yarn.lock* package-lock.json* ./
RUN if [ -f yarn.lock ]; then yarn install --frozen-lockfile --ignore-optional; \
    elif [ -f package-lock.json ]; then npm ci; \
    else npm install; fi

COPY . .
COPY --from=vendor /app/vendor ./vendor

# Provide a temporary .env so artisan commands inside vite build never fail on missing APP_KEY
RUN cp -n .env.example .env 2>/dev/null || printf "APP_KEY=base64:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=\n" > .env

ENV NODE_OPTIONS="--max-old-space-size=1024"
RUN npx vite build

# --- Stage 3: Ultra-Slim Production PHP 8.4-FPM + Nginx (~115 MB) ---
FROM php:8.4-fpm-alpine

# Install runtime libs + temporary build deps, compile extensions, strip binaries, and purge build deps in 1 layer
RUN apk add --no-cache \
        nginx gettext \
        libpng libjpeg-turbo freetype libzip icu-libs postgresql-libs \
    && apk add --no-cache --virtual .build-deps \
        $PHPIZE_DEPS libpng-dev libjpeg-turbo-dev freetype-dev \
        oniguruma-dev libxml2-dev libzip-dev icu-dev postgresql-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j$(nproc) \
        pdo_mysql pdo_pgsql mbstring exif pcntl bcmath gd zip intl opcache \
    && strip --strip-unneeded /usr/local/lib/php/extensions/*/*.so \
    && apk del --no-network .build-deps \
    && rm -rf /tmp/* /var/cache/apk/* /usr/src/*

WORKDIR /var/www/html

# Copy ONLY required application folders (excludes tests, docker, docs, node_modules)
COPY app ./app
COPY bootstrap ./bootstrap
COPY config ./config
COPY database ./database
COPY public ./public
COPY resources/views ./resources/views
COPY routes ./routes
COPY storage ./storage
COPY artisan composer.json ./

# Copy pre-installed vendor and compiled Vite assets from Stages 1 & 2
COPY --from=vendor /app/vendor ./vendor
COPY --from=assets /app/public/build ./public/build

# Strip unneeded vendor docs/tests and set permissions (including storage/app/public)
RUN mkdir -p storage/app/public storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache /run/nginx \
    && find vendor -type d \( -name "tests" -o -name "Tests" -o -name "docs" -o -name ".git" \) -exec rm -rf {} + 2>/dev/null || true \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

# Tune OPcache for low-memory (512 MB) Render Free containers
RUN printf 'opcache.enable=1\n\
opcache.memory_consumption=64\n\
opcache.interned_strings_buffer=8\n\
opcache.max_accelerated_files=10000\n\
opcache.validate_timestamps=0\n\
opcache.save_comments=1\n' > /usr/local/etc/php/conf.d/opcache.ini

# Tune PHP-FPM pool safely for Render Free (512 MB RAM) to stop pm.max_children warnings
RUN printf '[www]\n\
pm = dynamic\n\
pm.max_children = 8\n\
pm.start_servers = 2\n\
pm.min_spare_servers = 2\n\
pm.max_spare_servers = 4\n\
pm.max_requests = 500\n' > /usr/local/etc/php-fpm.d/zz-render.conf

# Nginx config template using Render's dynamic ${PORT}
RUN printf 'server {\n\
    listen ${PORT};\n\
    server_name _;\n\
    root /var/www/html/public;\n\
    index index.php index.html;\n\
    client_max_body_size 50M;\n\n\
    gzip on;\n\
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;\n\n\
    location / {\n\
        try_files $uri $uri/ /index.php?$query_string;\n\
    }\n\n\
    location ~* \\.(js|css|png|jpg|jpeg|gif|ico|svg|woff2?)$ {\n\
        expires 1y;\n\
        add_header Cache-Control "public, immutable";\n\
        try_files $uri =404;\n\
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

CMD sh -c "export PORT=\${PORT:-10000} && envsubst '\${PORT}' < /etc/nginx/http.d/default.conf.template > /etc/nginx/http.d/default.conf && php-fpm -D && rm -f public/storage && php artisan storage:link --no-interaction || true && php artisan config:clear && php artisan route:cache && php artisan view:cache && (php artisan migrate --force || true) && nginx -g 'daemon off;'"
