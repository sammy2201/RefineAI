# HumanLoop

HumanLoop is a full-stack human-in-the-loop AI evaluation platform. It generates model responses through a server-side OpenAI integration, stores every original response, and lets reviewers classify quality, add feedback, and create immutable corrected revisions. Dashboard and analytics views are calculated from PostgreSQL records.

## Features

- AI response generation using the OpenAI Responses API and `gpt-4.1-mini` by default
- Five human evaluation categories with written feedback
- Permanent original outputs and append-only human correction revisions
- Side-by-side difference view for original and corrected content
- Searchable, filterable, sortable response history
- Database-backed approval, correction, category, activity, and feedback analytics
- Loading, empty, validation, and server error states
- Responsive SaaS-style interface

## Architecture

```text
client/                         React + TypeScript + Vite
  src/
    api/                       Reserved for future grouped API modules
    components/                Reusable layout, charts, UI, and comparison components
    hooks/                     Async data hook
    lib/                       Typed HTTP client and formatters
    pages/                     Dashboard, generation, history, review, and analytics
    types/                     Shared client contracts

server/                         Express + TypeScript
  prisma/
    schema.prisma              Relational data model
    migrations/                Reproducible PostgreSQL migrations
    seed.ts                    Optional realistic starter data
  src/
    config/                    Environment parsing and defaults
    controllers/               HTTP request and response mapping
    db/                        Shared Prisma client
    middleware/                Async, CORS, and structured error handling
    routes/                    REST route registration
    services/                  OpenAI, response, revision, and analytics logic
    validators/                Zod request validation
  tests/                       API validation and behavior tests
  public/                      Generated frontend assets (not committed)

scripts/
  copy-client.mjs              Packages client/dist into server/public
```

The server follows a route → controller → service → Prisma flow. Production builds copy the Vite output into `server/public`, allowing one Express process to serve both the frontend and the `/api` routes from the same origin. No separate frontend URL or Nginx deployment is required.

Local development still runs Vite and Express separately for hot reload. The frontend contains no OpenAI credentials and uses same-origin `/api` endpoints in production.

## Data model

- `AIResponse` stores the prompt, immutable generated content, model, and timestamps.
- `HumanEvaluation` stores each review rating, feedback, optional correction, and review time.
- `ResponseRevision` stores the original content and revised content as a separate append-only record.

Evaluations are intentionally append-only so review history is available. Submitting a correction creates a revision in the same database transaction as its evaluation.

## Prerequisites

- Node.js 22+ and npm 10+
- Docker Desktop or Docker Engine with Compose, for the container workflow
- A PostgreSQL 16+ instance for direct local development
- An OpenAI API key with access to the configured model

## Environment configuration

Copy the example file:

```bash
cp .env.example .env
```

Set `OPENAI_API_KEY` to generate responses. Never commit `.env` or expose the key through any `VITE_*` variable.

| Variable | Purpose | Default |
| --- | --- | --- |
| `POSTGRES_USER` | PostgreSQL username | `humanloop` |
| `POSTGRES_PASSWORD` | PostgreSQL password | `change-me` |
| `POSTGRES_DB` | Database name | `humanloop` |
| `POSTGRES_PORT` | Host PostgreSQL port | `5432` |
| `DATABASE_URL` | Prisma connection URL | Local HumanLoop database URL |
| `SERVER_PORT` | Express port | `4000` |
| `CLIENT_URL` | CORS origin(s), comma-separated | `http://localhost:5173` |
| `OPENAI_API_KEY` | Server-only OpenAI credential | Empty |
| `OPENAI_MODEL` | Generation model | `gpt-4.1-mini` |
| `VITE_API_URL` | Browser API base path | `/api` |

Without an OpenAI key the application still runs, but generation returns a clear `503` configuration error.

## Run with Docker Compose

```bash
cp .env.example .env
# Add your OPENAI_API_KEY to .env
docker compose up --build
```

The complete application is available from one URL: <http://localhost:4000>. The API is served from <http://localhost:4000/api>, and PostgreSQL is available at `localhost:5432`.

Migrations run automatically before the server starts. To load the optional example records:

```bash
docker compose exec server npx tsx prisma/seed.ts
```

## Local development

Start PostgreSQL with Compose:

```bash
docker compose up -d database
```

Install dependencies, apply migrations, and optionally seed:

```bash
npm install
npm run db:generate --workspace server
npm run db:migrate:dev --workspace server
npm run db:seed --workspace server
```

Start the frontend and backend:

```bash
npm run dev
```

- Client: <http://localhost:5173>
- API: <http://localhost:4000/api>
- Health check: <http://localhost:4000/api/health>

## Build a single deployable server

```bash
npm install
npm run db:generate --workspace server
npm run build
```

`npm run build` compiles the backend, builds the React application, and copies `client/dist` to `server/public`. Deploy the `server/Dockerfile` as the only application service; it includes the frontend assets and serves them from the Express process.

Required production environment variables:

```text
NODE_ENV=production
DATABASE_URL=<PostgreSQL connection string>
OPENAI_API_KEY=<server-only OpenAI key>
OPENAI_MODEL=gpt-4.1-mini
CLIENT_URL=<the one public application URL>
```

Expose the server's `SERVER_PORT` and attach it to a managed PostgreSQL database. The frontend is available at `/`, the SPA routes fall back to `index.html`, and the REST API remains under `/api`. This produces one public application URL rather than separate frontend and backend origins.

## REST API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/responses/generate` | Generate and persist an AI response |
| `GET` | `/api/responses` | Search, filter, sort, and paginate responses |
| `GET` | `/api/responses/:id` | Get response, evaluations, and revisions |
| `POST` | `/api/responses/:id/evaluate` | Create an evaluation and optional revision |
| `GET` | `/api/responses/:id/revisions` | Get revision history |
| `GET` | `/api/analytics/overview` | Get dashboard metrics and activity |
| `GET` | `/api/analytics/evaluations` | Get evaluation distributions and feedback trends |

Errors use a consistent shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request is invalid.",
    "details": {}
  }
}
```

## Quality checks

```bash
npm test
npm run build
npm run lint
```

## Production considerations

- Provide `DATABASE_URL` and `OPENAI_API_KEY` through the deployment platform's secret store.
- Set `CLIENT_URL` to the single deployed application origin.
- Configure SPA fallback and `/api` routing in the Express deployment; both are handled by `server/src/app.ts`.
- Run PostgreSQL backups and monitor migration status.
- Place the API behind TLS and add authentication/authorization before exposing private response data.
- Add rate limiting and per-user quotas for OpenAI generation in multi-tenant deployments.
