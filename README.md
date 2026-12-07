# Greetings API — NestJS backend

**NestJS 12** server providing time-of-day greetings in five languages, with a
**SQLite** persistence layer (Node's built-in `node:sqlite` — no native
dependencies) and **Socket.IO** live updates.

## Endpoints

| Endpoint                | Description                                              |
| ----------------------- | -------------------------------------------------------- |
| `GET /health`           | `{ status, service, uptime }`                             |
| `GET /greetings`         | Greeting for `?name=&lang=` (en, ro, ru, fr, es); logs the greeting to SQLite, returns `{ name, lang, partOfDay, greeting, hello, time, count }` |
| `GET /greetings/stats`   | `{ total, recent[5] }` — persisted totals and latest entries |

CORS is enabled for local development.

## Real-time

Socket.IO gateway broadcasts a `greetings:update` event with `{ total, recent }`
to every connected client after each served greeting, and sends the current stats
on connection.

## Data

SQLite database at `data/greetings.db` (override with the `DB_PATH` env var;
use `:memory:` for ephemeral runs). The `greetings_log` table is created
automatically on startup. The `data/` directory is gitignored.

## Scripts

| Command               | What it does                          |
| --------------------- | --------------------------------------- |
| `npm run start:dev`   | Watch-mode dev server on http://localhost:3000 |
| `npm test`            | Unit tests (Vitest)                     |
| `npm run test:e2e`    | End-to-end tests (Vitest + supertest)   |
| `npm run build`       | Production build                         |

## Architecture

```
store (node:sqlite)  →  service (greeting logic)  →  controller (HTTP)
                                                  ↘  gateway (Socket.IO broadcast)
```

- `src/greetings/greetings.store.ts` — thin typed SQLite layer (`insert`, `count`, `recent`)
- `src/greetings/greetings.service.ts` — language table + part-of-day logic (mirrored by the frontend)
- `src/greetings/greetings.controller.ts` — HTTP routes; broadcasts stats after each greeting
- `src/greetings/greetings.gateway.ts` — Socket.IO gateway
