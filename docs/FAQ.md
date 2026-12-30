# Frequently Asked Questions

## Is Limousine self-hosted?

Yes. The product is intended to be distributed as source code for the customer to install and operate on their own server.

## Do I need a VPS?

The documented deployment approach uses Docker Compose on a Linux server. Confirm the supported hosting types and minimum server resources in the release-specific requirements before purchasing or installing.

## Do I need Docker?

The current deployment approach is Docker-based. The release package should include the Dockerfile and Compose configuration required for the supported deployment.

## Which database does it use?

The known database target is MySQL 8.

## Which PHP and Node.js versions are used?

The current project baseline is PHP 8.4 and Node.js 22. The frontend dependency manager is Yarn Classic 1.22.22.

## Can I change the domain later?

A domain can generally be changed by updating DNS, application URL and web-server/TLS configuration. Follow the deployment guide and test the change. Do not assume changing DNS alone is sufficient.

## Can I use my own payment gateway?

Only payment providers implemented in the purchased release are supported out of the box. Additional gateways may require development work.

## Are updates included?

**Verify before release:** State the actual update policy, entitlement period, delivery method and support terms for the Vibe96 listing. Do not promise lifetime updates unless that is the policy you intend to provide.

## Is installation or customization support included?

**Verify before release:** State exactly what installation assistance, bug-fix support and customization services are included with the product.

## Where can I get help?

Use the support channel and response policy stated on the product listing. Never send passwords, `.env` files, private keys or payment secrets when requesting support.
