# Vote

Plataforma SaaS multitenancy de sugestões com votação. Veja o [PRD](./PRD.md).

Stack: Next.js 16 (App Router), PostgreSQL 18, Drizzle ORM, Zod, TailwindCSS, Docker.

## Desenvolvimento local

```bash
cp .env.example .env
npm install
npm run db:up        # sobe o Postgres via Docker
npm run db:migrate   # aplica as migrations
npm run dev          # http://localhost:3000
```

## Stack completa no Docker

```bash
docker compose up --build   # db + migrate (one-shot) + app em http://localhost:3000
```

## Scripts

| Script | Descrição |
| - | - |
| `npm run db:generate -- --name <nome>` | Gera migration a partir de `src/db/schema.ts` |
| `npm run db:migrate` | Aplica migrations pendentes |
| `npm run db:studio` | Abre o Drizzle Studio |
| `npm run typecheck` / `npm run lint` | Verificações estáticas |

## API

- `POST /api/register` — cria um projeto (`name`, `slug?`, `email`, `password`, `plan`).
  Respostas: `201` criado, `400` JSON inválido, `422` validação, `409` e-mail/slug em uso.
