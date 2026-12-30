# Security Guide

Security is a shared responsibility between the product developer and the customer operating the server.

## 1. Production application settings

Use production settings:

```dotenv
APP_ENV=production
APP_DEBUG=false
```

Do not expose stack traces or detailed errors to visitors.

## 2. Secrets

- Keep `.env` outside version control.
- Use unique, strong passwords and keys per installation.
- Restrict access to secret files.
- Do not place backend secrets in Vite/React variables.
- Rotate credentials if they are exposed.
- Do not share secrets with support personnel.

## 3. Server and Docker

- Expose only required public ports.
- Do not publish MySQL or PHP-FPM ports to the internet.
- Keep the operating system, Docker and images updated.
- Use persistent volumes for required customer data.
- Apply least-privilege permissions.
- Use TLS for public traffic.

## 4. Accounts and authorization

Use strong administrator passwords and individual staff accounts where supported. Apply least-privilege permissions. Remove access that is no longer required.

**Verify before release:** Document the application's actual roles, permissions, password reset and session management behavior.

## 5. Payments

- Never store raw card data unless a specifically compliant architecture requires it.
- Keep payment secret keys server-side.
- Verify provider webhook signatures.
- Make webhook processing safe against duplicate delivery.
- Confirm amount and currency server-side.
- Do not trust browser redirects as proof of payment.

Document only payment integrations actually present in the release.

## 6. Backups and incident response

Encrypt backups where appropriate, restrict access and test restores. If a credential or server is compromised, restrict access, rotate affected secrets, preserve relevant logs and investigate before restoring service.

## 7. Security updates

Review framework and dependency security advisories. Test updates in a staging environment before applying them to production.
