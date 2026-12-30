# Troubleshooting

This guide lists general diagnostic steps for a Docker-based Laravel deployment. Exact causes depend on the release and server environment.

## 1. Services are not running

Check:

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  ps
```

Review logs:

```bash
docker compose \
  -f docker-compose.yml \
  -f docker-compose.prod.yml \
  logs --tail=200
```

Confirm the Compose files, environment values, disk space and Docker daemon status.

## 2. Application shows a 500 error

- Check Laravel logs in `storage/logs`.
- Check the PHP-FPM and Nginx container logs.
- Confirm `APP_DEBUG=false` in production.
- Confirm database connectivity.
- Confirm required environment variables are present.
- Confirm `storage` and `bootstrap/cache` are writable by the application user.

Do not enable public debug output on a live store.

## 3. Database connection fails

Check database service health, hostname, database name, username, password and network membership. In Docker, `DB_HOST` normally uses the Compose database service name rather than `localhost`; verify the actual service name.

## 4. Frontend assets are missing

Confirm the frontend image build completed successfully and that the Vite build manifest exists in the deployed public build directory. Rebuild using the release's Node and Yarn versions.

## 5. Uploaded files are missing

Check the Laravel storage volume, directory permissions, storage symlink and Nginx access to public uploads. Confirm that the relevant volume was not removed.

## 6. Queue jobs are not processing

Check the queue worker container and its logs. Confirm `QUEUE_CONNECTION=database`, queue migrations and database connectivity. Inspect failed jobs using the commands supported by the application.

## 7. Email is not delivered

Check the configured mail transport, host, port, encryption, username, password and sender address. Review provider-side delivery logs and spam filtering.

## 8. Payment problems

Use sandbox/test mode while diagnosing. Check server-side payment logs, webhook delivery and signature verification. Never share secret keys or full payment details when requesting support.

## 9. Information to include in a support request

Provide:

- Limousine version.
- Server operating system.
- Docker and Docker Compose versions.
- The action that caused the issue.
- Approximate time and timezone.
- Relevant redacted logs.
- Steps to reproduce.

Remove passwords, API keys, tokens, private keys, customer personal data and payment information before sharing logs.
