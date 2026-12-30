# Update Guide

This guide explains how a customer should update an existing Limousine installation.

> **Important:** The exact upgrade procedure depends on the release's deployment script, Compose configuration and migration history. Test every published upgrade against a copy of a customer database before release.

## 1. Before updating

1. Read the new release notes and changelog.
2. Check the supported upgrade path.
3. Check for required environment-variable changes.
4. Schedule a maintenance window if the update requires downtime.
5. Back up the database and uploaded files.
6. Confirm that the backup can be restored.

## 2. Review changes

Review changed files, dependency lockfiles, migration files and configuration examples. Do not overwrite the customer's `.env` or customer-uploaded files with release defaults.

## 3. Build and deploy

Use the deployment commands and script supplied for the release. Build the new images and deploy them according to the release-specific procedure.

Do not run commands copied from an unrelated version.

## 4. Apply migrations

After the application is deployed in the required order, run the documented migrations:

```bash
php artisan migrate --force
```

Use the correct container execution form if running through Docker. Confirm the application service name first.

## 5. Verify

- Check container health.
- Review application and web-server logs.
- Confirm administrator login.
- Confirm storefront pages load.
- Test a safe checkout/payment sandbox flow where applicable.
- Confirm uploaded files are available.
- Confirm queue workers and scheduled tasks are operating.

## 6. Rollback

Do not assume rolling back the application image automatically rolls back the database safely. Follow the release-specific rollback plan. Restore a database backup only after assessing data written since the backup.

## 7. Never do this casually

Do not delete Docker volumes, reset the database, regenerate the application key or overwrite customer environment files during an ordinary update.
