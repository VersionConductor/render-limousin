# License and Third-Party Notices

## 1. Project Overview

**Project Name:** Limousine

Limousine is an e-commerce web application developed using Laravel, React, Inertia.js and other third-party technologies.

This document describes the licensing considerations for the project, its dependencies and future commercial distribution.

This document is informational and does not replace a formal software license.

---

## 2. Project License

The project owner must explicitly choose and add a license before distributing or selling this software.

Until a license is added:

- Do not assume this project is open source.
- Do not assume third parties have permission to copy, modify or redistribute the source code.
- Do not claim that the project is released under MIT, GPL, Apache or another license.
- Do not include a license badge suggesting a license that has not been selected.

### Important

If you intend to sell this application commercially, choose an appropriate software license and add a `LICENSE` file to the project root.

For proprietary commercial distribution, consider a custom commercial license prepared or reviewed by a qualified legal professional.

---

## 3. Third-Party Technologies

This project uses third-party software and libraries.

Examples include:

| Technology | Purpose | License |
|---|---|---|
| Laravel | PHP application framework | MIT |
| React | Frontend UI library | MIT |
| Inertia.js | Server-driven frontend navigation | MIT |
| Vite | Frontend build tooling | MIT |
| PHP | Backend runtime | PHP License |
| MySQL | Database | Verify selected distribution and edition |
| Nginx | Web server | BSD-2-Clause |
| Docker | Container platform | Depends on the specific component and distribution |
| Node.js | JavaScript runtime | MIT |

The table is an initial reference, not a complete dependency audit.

Licenses can differ between packages, versions, editions and distributions. Verify the actual license of every dependency before distributing the application.

---

## 4. Dependency Licensing

### PHP Dependencies

PHP dependencies are managed through:

- `composer.json`
- `composer.lock`

Before commercial distribution:

1. Review all installed Composer packages.
2. Identify their licenses.
3. Check for copyleft or commercial restrictions.
4. Review any attribution requirements.
5. Retain required copyright and license notices.

### JavaScript Dependencies

JavaScript dependencies are managed through:

- `package.json`
- `yarn.lock`

Before commercial distribution:

1. Review all installed npm packages.
2. Identify their licenses.
3. Check transitive dependencies.
4. Review attribution requirements.
5. Check for dependencies with restrictions incompatible with your distribution model.

Do not assume that all dependencies use MIT licenses.

---

## 5. Commercial Distribution

If Limousine is distributed as a commercial product:

- Include the appropriate project license.
- Preserve third-party copyright notices.
- Comply with the licenses of all bundled dependencies.
- Do not remove required attribution.
- Do not redistribute third-party assets without permission.
- Do not claim ownership of third-party software.
- Review commercial licensing requirements for all services and integrations.

If customers receive source code, binaries or Docker images, review the licensing implications of each distributed component.

---

## 6. Branding, Images and Other Assets

All images, icons, fonts, logos, illustrations and other assets must have appropriate usage rights.

Before including an asset:

- Confirm that it is original, licensed or otherwise permitted for use.
- Keep attribution information when required.
- Do not use copyrighted assets without permission.
- Do not assume that publicly accessible assets are free for commercial use.

Third-party brand names and trademarks remain the property of their respective owners.

---

## 7. External Services and Integrations

The application may integrate with external services, including payment gateways, hosting providers, email services and other APIs.

Each external service has its own terms, licensing requirements and usage restrictions.

Developers and operators must review those terms before using the service commercially.

Examples include:

- Payment processing services.
- Email delivery providers.
- Hosting and infrastructure providers.
- Domain registration services.
- Storage and file delivery services.

Integration with an external service does not transfer ownership of that service's software or trademarks.

---

## 8. Security and License Compliance

Before every commercial release:

- Review Composer dependencies.
- Review JavaScript dependencies.
- Check for known security vulnerabilities.
- Verify third-party license compatibility.
- Preserve required notices.
- Remove unauthorized assets.
- Ensure proprietary credentials and secrets are not included in releases.

Keep dependency versions and lockfiles under version control to make releases reproducible.

---

## 9. Disclaimer

This document is provided for informational and project-management purposes only.

It does not constitute legal advice or establish a license for the Limousine application.

The project owner is responsible for selecting an appropriate project license and ensuring compliance with applicable third-party licenses, copyright laws, trademarks and commercial distribution requirements.

---

## 10. License Status

| Item | Status |
|---|---|
| Project license | Not yet selected |
| Root `LICENSE` file | To be added |
| Third-party dependency audit | Required before commercial release |
| Asset licensing review | Required |
| Commercial distribution review | Required |

**Important:** Do not commercially distribute the application until the project license and third-party licensing requirements have been reviewed.