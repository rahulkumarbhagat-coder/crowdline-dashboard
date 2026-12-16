# Crowdline — Crowd Management dashboard

A single-page console for live crowd monitoring: sign in, pick a site, and see who is inside
right now, footfall and dwell for the period, hourly occupancy and visitor mix, live zone
head-counts, a real-time alert feed and the full visit log.

## Stack

Same conventions as the other Razornext Next.js projects:

- **Next.js 16** (App Router, `src/proxy.ts` route guard), **React 19**, **TypeScript** (strict)
- **Tailwind CSS 4** with CSS-variable tokens in `src/app/globals.css` (light and dark), Radix
  primitives via `radix-ui`, shadcn-style components in `src/components/ui`, `lucide-react`
- **TanStack Query 5** for every piece of server and live state, **axios** client
- **socket.io-client** for live occupancy and alerts, **Recharts** for charts
- **react-hook-form + zod** for the login form, **zod** for request validation in route handlers
- `@t3-oss/env-nextjs` for typed env, **Vitest** + Testing Library, ESLint 9, Prettier,
  Husky + lint-staged + commitlint

## Getting started

```bash
cp .env.example .env.local   # values point at the staging API
npm install
npm run dev                  # http://localhost:3000
```

Staging test accounts: `test@test.com` / `1234567890`, `dummy@example.com` / `1234567890`.

| Script             | What it does                                 |
| ------------------ | -------------------------------------------- |
| `npm run dev`      | Dev server                                   |
| `npm run build`    | Production build                             |
| `npm run validate` | Prettier check, ESLint, type-check and tests |
| `npm run fix`      | Format and auto-fix lint                     |
| `npm test`         | Unit tests                                   |

## How it fits together

```
Browser ──axios──▶ /api/* (Next route handlers, BFF) ──fetch + Bearer──▶ Crowd API
   │                    ▲ httpOnly session cookie
   └──Socket.IO (websocket, token from /api/auth/socket-token)──▶ Crowd API
```

- **Auth.** `POST /api/auth/login` exchanges credentials for the upstream JWT and stores it in
  an httpOnly, `SameSite=Lax` cookie that expires with the token. Page scripts never see it,
  except the Socket.IO handshake, which asks `/api/auth/socket-token` on each (re)connect.
  `src/proxy.ts` keeps signed-out visitors on `/login` (deep links survive via `?next=`), and
  the session provider signs out the moment the token expires (the API has no refresh).
- **API calls.** All analytics go through `/api/sites` and `/api/analytics/[metric]`, which
  validate input with zod, attach the token server-side, time out after 10 s and map upstream
  errors to one JSON shape. The upstream answers an expired token with 403; the BFF turns
  401/403 into a 401 and clears the cookie, and the axios interceptor sends the user to sign in.
- **Caching.** Keys live in `src/lib/query-keys.ts`. Analytics keys hold the range _preset_,
  not timestamps, and bounds are resolved at fetch time, so polling slides "now" forward
  without new cache entries. Footfall refreshes every 30 s, charts every 60 s, the first log
  page every 20 s; `keepPreviousData` holds the last view while a new site or range loads.
  Retries skip 4xx errors.
- **Live data.** `LiveProvider` owns the only socket and writes `live_occupancy` (batched
  per animation frame) and `alert` events into the query cache (`src/lib/socket/live-cache.ts`).
  Components subscribe with `useLiveSite` / `useAlerts`, so remounts and reconnects never
  lose state. High-security entries at the watched site raise a rate-limited toast.
- **Time zones.** "Today" and "7d" follow the _site's_ calendar day (`@date-fns/tz`), and every
  timestamp is shown in the site's local time with its UTC offset.
- **URL state.** Site, range and log page live in the query string, so views can be shared.

## API notes (verified against staging)

- `POST /api/auth/login` → `{ token }` (1 h JWT). Bad credentials → 401.
- `GET /api/sites` → sites with zones (`securityLevel: high | medium | low`).
- `POST /api/analytics/{footfall|dwell|occupancy|demographics|entry-exit}` with
  `{ siteId, fromUtc, toUtc }` in epoch ms (`pageSize`, `pageNumber` for entry-exit).
- Socket.IO events (undocumented in Swagger): `live_occupancy`
  `{ ts, siteId, siteOccupancy, zoneId, zoneOccupancy, genderCount }`, `alert`
  `{ ts, eventId, direction: entry|exit|zone-entry|zone-exit, severity, person…, zone…, site… }`,
  and `sim:event` (same as `alert`, unused). Events arrive for every site; the UI filters.

## Folder layout

```
src/
  app/                 routes: /login, / (dashboard), /api/* route handlers
  components/ui/       generic primitives (no API calls)
  components/features/ auth and dashboard components
  hooks/               TanStack Query hooks and small client hooks
  lib/                 http client, query keys, time/format helpers, socket cache, server helpers
  providers/           query, theme, session and live (socket) providers
  services/            thin axios calls, one file per resource
  schemas/  types/     zod schemas and API types
```
