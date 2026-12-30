<<<<<<< HEAD
# --- Stage 1: Base PHP 8.4-FPM ---
FROM php:8.4-fpm-alpine AS base

RUN apk add --no-cache \
    git curl unzip zip libpng-dev oniguruma-dev libxml2-dev libzip-dev icu-dev \
    && docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd zip intl
=======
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
>>>>>>> setup/workflow

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer
WORKDIR /var/www/html

<<<<<<< HEAD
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
=======
# Copy application code and built Vite assets
COPY . .
COPY --from=assets /app/public/build ./public/build

# Install production Composer dependencies and set permissions
RUN mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache /run/nginx \
>>>>>>> setup/workflow
    && composer install --no-dev --no-interaction --optimize-autoloader \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

<<<<<<< HEAD
EXPOSE 9000
ENTRYPOINT ["deploy.sh"]
CMD ["php-fpm"]
=======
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
>>>>>>> setup/workflow
