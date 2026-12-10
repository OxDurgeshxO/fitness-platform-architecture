# Security Policy

## Reporting a vulnerability

Please do not open a public issue for security problems. Use GitHub's private vulnerability reporting for this repository (Security tab > Report a vulnerability).

## Secrets

- Never commit real passwords, API keys or tokens. `.env` files stay local.
- `docker-compose.prod.yml` requires `POSTGRES_PASSWORD` and `REDIS_PASSWORD` to be set and has no fallback values.
- If a secret was ever committed, rotate it at the provider first, then remove it from the repository.
