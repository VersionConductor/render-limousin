# --- Stage 1: Base PHP 8.4-FPM ---
FROM php:8.4-fpm-alpine AS base

RUN apk add --no-cache \
    git curl unzip zip libpng-dev oniguruma-dev libxml2-dev libzip-dev icu-dev \
    && docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd zip intl

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer
WORKDIR /var/www/html

COPY docker/php/www.conf /usr/local/etc/php-fpm.d/www.conf
COPY docker/deploy.sh /usr/local/bin/deploy.sh
RUN chmod +x /usr/local/bin/deploy.sh

# --- Stage 2: Local Development (Includes Node 22 & Yarn for Vite) ---
FROM base AS dev
COPY --from=node:22-alpine /usr/local/bin/node /usr/local/bin/node
COPY --from=node:22-alpine /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s /usr/local/lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx \
    && npm install -g yarn

COPY . .
RUN composer install --no-interaction
EXPOSE 9000 5173
ENTRYPOINT ["deploy.sh"]
CMD ["php-fpm"]

# --- Stage 3: Build React/Vite Assets for Production (Node 22) ---
FROM node:22-alpine AS assets
WORKDIR /app
COPY package.json yarn.lock* ./
RUN yarn install --frozen-lockfile
COPY resources ./resources
COPY vite.config.* tailwind.config.* postcss.config.* tsconfig.json* ./
RUN yarn build

# --- Stage 4: Lean Production Image ---
FROM base AS prod
COPY . .
COPY --from=assets /app/public/build ./public/build

# Stash public/ into public-dist/ so deploy.sh can populate the shared Nginx volume
RUN cp -r public public-dist \
    && composer install --no-dev --no-interaction --optimize-autoloader \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

EXPOSE 9000
ENTRYPOINT ["deploy.sh"]
CMD ["php-fpm"]
