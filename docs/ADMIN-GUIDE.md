# Administrator Guide

This guide is intended for the owner or staff member operating a Limousine store.

> **Verify before release:** The exact menu names, permissions and available admin features must be checked in the released application. This guide deliberately does not invent screens or workflows.

## 1. Accessing the administration area

Use the administrator URL and account creation procedure supplied for your release. Keep administrator credentials private and use a unique, strong password.

If the application supports roles or permissions, give each staff member only the access needed for their job.

## 2. Store dashboard

**Verify before release:** Add a screenshot and describe the actual dashboard cards, reports, alerts and navigation available in this version.

## 3. Products and categories

**Verify before release:** Document the actual product fields and workflows, including:

- Creating, editing and disabling a product.
- Product name, slug and SKU rules.
- Product images and upload limits.
- Product pricing and stock behavior.
- Category assignment and category hierarchy.
- Product variants and their actual attributes.
- Publishing or visibility controls, if implemented.

Do not promise variant, stock or bulk-management behavior unless it is present and tested.

## 4. Orders

**Verify before release:** Document the actual order list, order detail page, status options, customer information, shipping information, payment information, refunds and cancellation behavior.

Explain which actions are reversible and which actions affect payment or inventory.

## 5. Customers

**Verify before release:** Document customer search, customer details, order history and any customer-management actions available to administrators. Explain privacy and access restrictions.

## 6. Shipping, tax and currency

**Verify before release:** Describe the actual configuration locations and calculation rules. State whether rates are fixed, location-based or otherwise configured. Include examples only after checking the code and tests.

## 7. Payments

**Verify before release:** List only integrated providers. Explain test mode, live mode, webhook status and how administrators can identify a confirmed payment. Never instruct administrators to mark an order paid solely because a customer shows a success page or screenshot.

## 8. Staff security

- Use individual accounts where supported.
- Do not share administrator passwords.
- Remove access when a staff member leaves.
- Use least-privilege permissions.
- Keep the application and server updated.
- Never share customer exports or payment-related data unnecessarily.

## 9. Getting help

Before contacting support, record the application version, the page or action involved, the time of the issue and any relevant error message. Remove personal information and secrets from screenshots and logs.
