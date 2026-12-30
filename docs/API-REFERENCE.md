# API Reference

This document is the reference for HTTP endpoints exposed by the Limousine release.

> **Verify before release:** No route list has been inspected for this document. Do not treat the examples below as real endpoints. Generate the endpoint inventory from the actual Laravel route definitions and document each route's middleware, authorization, validation and response.

## 1. Discovering routes

From the project root, run:

```bash
php artisan route:list
```

For a more focused view, use the options supported by the installed Laravel version:

```bash
php artisan route:list --path=api
```

Record the output for the release and identify which routes are public web routes, Inertia routes, authenticated routes, webhook routes and API routes.

## 2. Endpoint documentation format

Document each real endpoint using this format:

### `METHOD /actual/route`

- **Purpose:** What the endpoint does.
- **Authentication:** Public, session-authenticated, token-authenticated or provider-signed.
- **Authorization:** Required role, policy or permission.
- **Middleware:** Actual middleware applied.
- **Path parameters:** Name, type and constraints.
- **Query parameters:** Name, type, allowed values and defaults.
- **Request body:** Fields, types, validation rules and required/optional status.
- **Success response:** Actual status code and response structure.
- **Error responses:** Actual validation, authentication, authorization and not-found behavior.
- **Side effects:** Database changes, emails, jobs, payments or other effects.
- **Idempotency:** Explain whether retries are safe.

## 3. Authentication

**Verify before release:** Describe the authentication mechanism actually used by the API. Do not assume Laravel Sanctum, Passport, bearer tokens or session authentication without inspecting dependencies and route middleware.

Never publish real access tokens, session cookies or credentials in examples.

## 4. Validation and errors

Document the actual validation response format and relevant HTTP status codes. Include redacted examples based on real application responses.

## 5. Webhooks

**Verify before release:** List implemented webhook endpoints, provider signature verification, retry behavior and idempotency handling. Do not expose webhook signing secrets.

## 6. API versioning and compatibility

**Verify before release:** State whether routes are versioned and describe the compatibility policy. Do not promise a stable public API unless one is maintained and tested.
