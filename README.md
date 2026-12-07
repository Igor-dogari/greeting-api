# Greetings API — NestJS backend

**NestJS 12** server providing time-of-day greetings in five languages, with a
**SQLite** persistence layer (Node's built-in `node:sqlite` — no native
dependencies) and **Socket.IO** live updates.

## Endpoints

| Endpoint                | Description                                              |
| ----------------------- | -------------------------------------------------------- |
| `GET /health`           | `{ status, service, uptime }`                             |
| `GET /languages`        | The language table (en, ro, ru, fr, es) — the single source of truth used by the frontend |
| `GET /greetings`         | Greeting for `?name=&lang=` (en, ro, ru, fr, es); logs the greeting to SQLite, returns `{ name, lang, partOfDay, greeting, hello, time, count }` |
| `GET /greetings/stats`   | `{ total, recent[5] }` — persisted totals and latest entries |
| `GET /chat/messages`     | Chat history, oldest first (`?limit=`, max 200)                |
| `GET /chat/users`        | The four mocked chat participants                               |

CORS is enabled for local development.

## Real-time

Socket.IO gateways:

- `greetings:update` — `{ total, recent }` broadcast after each served greeting
- `chat:message` — `{ author, name, avatar, text, createdAt }`; the visitor sends
  via the `chat:send` socket event, the server persists it, broadcasts it back,
  then 1–2 mocked users reply after random delays
- `chat:typing` — `{ name, typing }` shown just before each mocked reply

## Data

SQLite databases (Node's built-in `node:sqlite`, no native dependencies):

- `data/greetings.db` (`DB_PATH` env var) — `greetings_log` table
- `data/chat.db` (`CHAT_DB_PATH` env var) — `chat_messages` table

Both are created automatically on startup. The `data/` directory is gitignored.

## Scripts

| Command               | What it does                          |
| --------------------- | --------------------------------------- |
| `npm run start:dev`   | Watch-mode dev server on http://localhost:3000 |
| `npm test`            | Unit tests (Vitest)                     |
| `npm run test:e2e`    | End-to-end tests (Vitest + supertest)   |
| `npm run build`       | Production build                         |

## Architecture

```
store (node:sqlite)  →  service (domain logic)  →  controller (HTTP)
                                                ↘  gateway (Socket.IO broadcast)
```

Two mirrored feature modules — `src/greetings/` and `src/chat/` — each with the
same store → service → controller/gateway shape.

- `src/greetings/greetings.store.ts` — thin typed SQLite layer (`insert`, `count`, `recent`)
- `src/greetings/greetings.service.ts` — language table + part-of-day logic (mirrored by the frontend)
- `src/greetings/greetings.controller.ts` — HTTP routes; broadcasts stats after each greeting
- `src/greetings/greetings.gateway.ts` — Socket.IO gateway
