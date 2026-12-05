# Security policy

## Reporting a vulnerability

Please do not report security issues in a public GitHub issue.

Use GitHub's private vulnerability reporting for this repository:

<https://github.com/sufiankhan-dev/commitopia/security/advisories/new>

Include the affected route or module, steps to reproduce, and the impact you expect. Do
not include real access tokens, database credentials or another person's contribution
data.

## Scope

Commitopia handles GitHub OAuth sessions and contribution calendars. Security-sensitive
areas include:

- GitHub access token handling and Better Auth sessions
- City ownership checks and public/private visibility
- API input validation and error responses
- Security headers and the Content Security Policy
- Database migrations and environment configuration

## Supported versions

Security fixes are applied to the `main` branch. Self-hosted deployments should track the
latest release and apply database migrations before deploying.
