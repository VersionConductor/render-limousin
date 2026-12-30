# Database Documentation

## 1. Database engine

The known database target is MySQL 8. The exact supported MySQL release and server configuration should be verified against the tested product release.

## 2. Schema source of truth

Laravel migrations are the source of truth for creating and evolving the database schema.

Review:

```text
database/
├── migrations/
├── factories/
└── seeders/
```

The exact contents may differ. Document the real files in the release.

## 3. Table inventory

**Verify before release:** Generate a complete table inventory from the migrations. For each table, document:

- Purpose.
- Primary key.
- Important columns and data types.
- Foreign keys and relationships.
- Unique constraints and indexes.
- Nullable fields and defaults.
- Whether records are soft-deleted.
- Important application code that uses the table.

Do not infer the schema from model names alone.

## 4. Relationships

Document the real Eloquent relationships and corresponding database constraints. Include an entity-relationship diagram generated from the actual schema.

## 5. Money and quantities

Use appropriate fixed-precision decimal database types for monetary values. Document the application's actual currency, precision, rounding and tax/shipping calculation rules after checking implementation and tests.

## 6. Migrations

Run migrations in a controlled deployment:

```bash
php artisan migrate --force
```

Do not edit migrations that have already been distributed or applied to customer databases as a substitute for creating a new migration. Never run `migrate:fresh` or `db:wipe` on a customer production database.

## 7. Seeders

**Verify before release:** List the seeders included in the product, what data they create and whether they are safe to run more than once. Clearly distinguish demo/sample data from required system data.

Do not instruct customers to run seeders on production unless their effects are understood and documented.

## 8. Backup and restore

Back up the database before upgrades and schema changes. Store backups securely, restrict access and test restoration on a separate environment.

See [DEPLOYMENT.md](DEPLOYMENT.md) for operational guidance.
