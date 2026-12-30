#!/bin/sh
set -e

# Run setup tasks ONLY on the main web container (php-fpm)
if [ "$1" = "php-fpm" ]; then
    if [ ! -f .env ] && [ -f .env.example ]; then
        cp .env.example .env
    fi

    if [ -f .env ] && ! grep -q "^APP_KEY=base64:" .env && [ -z "$APP_KEY" ]; then
        php artisan key:generate --no-interaction
    fi

    # Sync compiled public/ assets into the shared Nginx volume in production
    if [ "$APP_ENV" = "production" ] && [ -d /var/www/html/public-dist ]; then
        rm -rf /var/www/html/public/*
        cp -r /var/www/html/public-dist/. /var/www/html/public/
    fi

    chown -R www-data:www-data /var/www/html/storage /var/www/html/bootstrap/cache

    if [ ! -L /var/www/html/public/storage ]; then
        php artisan storage:link --no-interaction || true
    fi

    php artisan migrate --force --no-interaction

    if [ "$APP_ENV" = "production" ]; then
        php artisan config:cache
        php artisan route:cache
        php artisan view:cache
    fi
fi

# Runs "php-fpm" for app, or "php artisan queue:work/listen" for worker
exec "$@"
