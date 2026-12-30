#!/usr/bin/env bash
set -euo pipefail

# 1. Install Docker if not present
if ! command -v docker >/dev/null 2>&1; then
    echo "Installing Docker..."
    curl -fsSL https://get.docker.com | sudo sh
    sudo usermod -aG docker "$USER" || true
fi

# 2. Open ports 80 and 443 if ufw is active
if command -v ufw >/dev/null 2>&1 && sudo ufw status | grep -q "Status: active"; then
    sudo ufw allow 80/tcp
    sudo ufw allow 443/tcp
    sudo ufw allow 443/udp
fi

# 3. Create .env.prod if it does not exist
if [ ! -f .env.prod ]; then
    cp .env.example .env.prod

    APP_KEY_VAL="base64:$(openssl rand -base64 32)"
    DB_PASS_VAL="$(openssl rand -hex 16)"
    DB_ROOT_PASS_VAL="$(openssl rand -hex 16)"

    read -rp "Enter your domain (e.g. example.com, or ':80' for IP-only HTTP): " DOMAIN_INPUT
    DOMAIN_INPUT="${DOMAIN_INPUT:-:80}"

    if [ "$DOMAIN_INPUT" = ":80" ]; then
        APP_URL_VAL="http://localhost"
    else
        APP_URL_VAL="https://${DOMAIN_INPUT}"
    fi

    sed -i "s|^APP_ENV=.*|APP_ENV=production|; \
            s|^APP_DEBUG=.*|APP_DEBUG=false|; \
            s|^APP_KEY=.*|APP_KEY=${APP_KEY_VAL}|; \
            s|^APP_DOMAIN=.*|APP_DOMAIN=${DOMAIN_INPUT}|; \
            s|^APP_URL=.*|APP_URL=${APP_URL_VAL}|; \
            s|^DB_HOST=.*|DB_HOST=db|; \
            s|^DB_DATABASE=.*|DB_DATABASE=limousine|; \
            s|^DB_USERNAME=.*|DB_USERNAME=limousine|; \
            s|^DB_PASSWORD=.*|DB_PASSWORD=${DB_PASS_VAL}|; \
            s|^DB_ROOT_PASSWORD=.*|DB_ROOT_PASSWORD=${DB_ROOT_PASS_VAL}|" .env.prod

    {
        echo ""
        echo "# MySQL Container Credentials"
        echo "MYSQL_DATABASE=limousine"
        echo "MYSQL_USER=limousine"
        echo "MYSQL_PASSWORD=${DB_PASS_VAL}"
        echo "MYSQL_ROOT_PASSWORD=${DB_ROOT_PASS_VAL}"
    } >> .env.prod

    echo "Created .env.prod with generated APP_KEY and MySQL passwords."
fi

# 4. Build and start containers
echo "Building and starting production containers..."
sudo docker compose -f docker-compose.vps.yml up -d --build

echo ""
echo "Deployment started! Check status with:"
echo "  sudo docker compose -f docker-compose.vps.yml ps"
echo "  sudo docker compose -f docker-compose.vps.yml logs -f app caddy"
