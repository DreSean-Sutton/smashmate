# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

SmashMate is a Smash Ultimate reference app: fighter list, per-fighter frame data (moves, throws, movements, stats), user accounts and favorites. It is a monorepo with three separate npm packages (root, `client/`, `server/`), each with its own `package.json` and lockfile. Install each one separately.

Node 20.19 or newer is required. `.npmrc` sets `engine-strict=true`, so installs fail on older Node.

## Commands

Run these from the repo root unless noted otherwise.

```bash
npm run install:client && npm run install:server   # npm ci in each package
npm run dev           # Vite on :3000 + nodemon/ts-node server on :5000, in parallel
npm run build         # client: tsc && vite build -> client/dist; server: tsc -> server/build
npm start             # node server/build/server.js (production entry, used by Procfile)
```

Testing: the `test` script in both packages is `jest --watch`. For a single non-interactive run, call jest directly:

```bash
cd client && npx jest --watchAll=false                     # all client tests
cd client && npx jest src/__tests__/UI-tests/App.ui.test.tsx  # one file
cd client && npx jest -t "renders without crashing"        # by test name
cd server && npx jest --watchAll=false
```

- The client Jest config in `client/package.json` enforces a 90% global line-coverage threshold. Current coverage is about 70%, so jest exits with code 1 even when every test passes. Check the pass/fail counts, not only the exit code.
- There is no lint script.

## Architecture

### Two backends

- **Fighter data** (fighter list, moves, throws, movements, stats) comes from the external **Ultimate API**, a separate project backed by Postgres. The client calls it directly with axios. Its base URL is `FIGHTER_API_URL` in `client/src/lib/fighter-api-url.ts`.
  - It currently points at a local copy on `http://localhost:5001`, because the app isn't deployed.
  - The production URL is in a comment in that file. Switch it back before deploying.
  - All fetch helpers live in `client/src/lib/`.
- **This repo's Express server** (`server/`) handles only auth (`/api/auth/*`) and favorites (`/api/favoriting/*`), stored in MongoDB through Mongoose (`server/model/profile.ts`).
  - The client calls it with relative `/api/...` URLs. In dev, Vite proxies `/api` to `:5000` (see `client/vite.config.mts`).
  - In production the same Express process also serves `client/dist` and falls back to `index.html` for SPA routes.

### Environment

The server reads `../.env` relative to `server/`, so the file lives at the repo root. See `.env.example` for `MONGO_URL`, `PORT`, `NODE_ENV` and `TOKEN_SECRET`.

### Server

- `server/server.ts` wires up the middleware and routers. Each feature has a pair of files in `controllers/`: `*Routes.ts` and `*Controller.ts`.
- Errors are thrown as `ClientError` (`client-error.ts`) and turned into responses by `error-middleware.ts`.
- Passwords are hashed with argon2. Sign-in issues a JWT.
- The server compiles to CommonJS with `module: NodeNext`, and the code mixes `import` with `require`.

### Client

- Stack: React 19, React Router 7, Redux Toolkit, react-bootstrap.
- The store is in `client/src/app/store.ts` and has three slices:
  - `currentUser` (`features/account`): user info and token. It lives only in Redux and isn't persisted.
  - `fighterArray` (`features/fighters`): fighters keyed by name, as `{ length, fighterData: { [fighter]: {...} } }`. `App.tsx` builds this from the API's array response.
  - `favoriting` (`features/favorites`).
- `App.tsx` owns the top-level fetching (the fighter list and the user's favorites) and the routes:
  - `/`
  - `/favorites`
  - `/character-details/:fighter/:currentDataType`
  - `/registration/{create-account,sign-in}`
- Per-fighter data tables are in `components/data-fetches/`, one component per data type.
- The fetch helpers in `lib/` return `{ error }` instead of throwing. Callers must check the shape of the result, for example `Array.isArray(result)` in `App.tsx`.

### Tests

- Client tests live in `client/src/__tests__/` and are split into `UI-tests/` and `integration-tests/`.
- Render components with `renderWithProviders` from `client/src/util/test-utils.tsx`. It wraps them in a Router and a fresh store, and takes an optional `preloadedState`.
- The integration tests mock HTTP with nock (`nock(FIGHTER_API_URL)`). Every nock-based test file needs both of these lines, or nock won't intercept the requests:
  - a `/** @jest-environment node */` docblock;
  - `axios.defaults.adapter = 'http'`.
- `jest-polyfills.ts` (in `setupFiles`) polyfills TextEncoder and TextDecoder. `jest-setup.ts` (in `setupFilesAfterEnv`) guards its window-only mocks with `typeof window !== 'undefined'`, so the setup also works in the node environment.
- Some client UI tests call the real fighter API, so the API at `FIGHTER_API_URL` must be running and healthy for them to pass.
- Server tests (`server/__tests__/routes/`) use supertest against `http://localhost:${PORT}`, with nock intercepting those same requests. They don't exercise the Express handlers, so a passing run says little about the server code.

## Deployment

The app deploys to AWS Elastic Beanstalk:

- `.ebextensions/01_build.config` runs `npm ci` in `client/` and `server/`.
- The `Procfile` runs `npm start`.
