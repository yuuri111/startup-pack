# SaaS Template (Next.js + REST + Prisma + Auth.js + Stripe)

![ci](https://github.com/OWNER/REPO/actions/workflows/ci.yml/badge.svg)
![codeql](https://github.com/OWNER/REPO/actions/workflows/codeql.yml/badge.svg)
![release](https://github.com/OWNER/REPO/actions/workflows/release.yml/badge.svg)

## Setup

```bash
# 1) start db
docker compose up -d db

# 2) env
cp .env.example .env
# set STRIPE_SECRET_KEY / STRIPE_PRICE_ID / STRIPE_WEBHOOK_SECRET

# 3) prisma
npx prisma migrate dev

# 4) dev
npm run dev
```

## Auth

- Credentials login (email/password)
- Register: POST /api/auth/register { email, password, name? }

## REST Endpoints

- GET/POST `/api/projects`
- PATCH/DELETE `/api/projects/:id`
- POST `/api/billing/checkout`
- POST `/api/billing/webhook` (Stripe)

## Notes

- App Router, Tailwind, ESLint enabled
- Tests: Vitest + RTL + jsdom (coverage via v8)
- Conventional Commits + semantic-release + CHANGELOG
- Security: CodeQL, Dependabot
- Prisma Client generated to `node_modules/@prisma/client`
