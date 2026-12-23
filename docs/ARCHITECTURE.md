# How the environment works

Read this before the evaluation: it explains each part and why it is there.

```text
Browser ──HTTPS :8443──> caddy ──┬─ /api/*, /socket.io/* ──> backend:3000 ──> db:5432
                                 └─ everything else ───────> frontend:5173
```

## Docker Compose

`compose.yaml` describes four containers on one private network, where each is reachable by its service name (`db`, `backend`…). Only Caddy has a `ports:` line, and it is bound to `127.0.0.1`, so nobody else on the network can reach your machine.

**Startup order.** `depends_on` with `condition: service_healthy` waits until a service really answers, not only until it has started: db, then backend, then caddy. `/api/health` runs a real SQL query, so a healthy backend also proves the database works.

**Volumes** survive when containers are deleted: `db_data` (database), `uploads` (user files), `caddy_data` (certificate authority). Since PostgreSQL 18 the database volume is mounted on `/var/lib/postgresql`, not on its `data` subfolder.

**Hot reload.** The `src` folders are shared with the containers. Vite updates the browser through a WebSocket, and `node --watch` restarts the backend. `node_modules` is not shared: libraries like `sharp` and `bcrypt` contain compiled code that differs between macOS and Linux.

## Dockerfiles

- `package*.json` files are copied before the source. Docker reuses the slow `npm ci` layer until they change.
- Each file has several stages. `development` runs with hot reload; `production` contains the built version.
- The Node processes run as the unprivileged user `node`.
- `.dockerignore` blocks everything except what we list, so `.env` can never enter an image.

There is no build step for the backend: Node.js 24 runs TypeScript by removing the types. It does not check them; `make check` and CI do.

## Development and production

`make` is for daily work. `make prod` adds `compose.prod.yaml`: no Vite server, Caddy serves the built files, and the source is inside the image. Both use the same database.

## Caddy and HTTPS

The subject requires HTTPS for every connection to the backend from outside, and allows plain HTTP between our own containers (III.3). Caddy decrypts HTTPS, then forwards the request.

`tls internal` makes Caddy create its own certificate authority, because no public authority can issue a certificate for `localhost`. `make trust` tells your computer to accept that authority. Its private key never leaves your Docker volume.

One address for everything also means no CORS configuration, and one cookie for the pages, the API and Socket.IO.

Express receives plain HTTP from Caddy. `trust proxy` in `server.ts` makes it believe the `X-Forwarded-Proto: https` header. Without it, secure session cookies would never be sent.

## Environment variables

`backend/src/config/env.ts` checks every variable with Zod when the backend starts. A missing or invalid one stops it immediately with a clear message, instead of causing a strange error later. Use `env.NAME`, never `process.env.NAME`.

## npm workspaces

One lockfile for three packages. `@feedme/shared` is a link to the `shared/` folder, so a Zod schema written once validates the form in React and the request in Express. TypeScript types disappear at runtime; Zod checks real data.

`npm ci` installs exactly what the lockfile says. CI and Docker use it, never `npm install`.

## CI

On each pull request, GitHub runs two jobs: format, lint and types; then the same `make`, `make smoke` and `make prod` as on your computer.

## Decisions

| Choice           | Reason                                                                                                                                                |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prisma 7.10.1    | The sign-off asks to pin version 7. Only the tool is prepared: no model, no migration. **The Backend and Realtime developers decide after spike S2.** |
| TypeScript 6.0.3 | `typescript-eslint` does not support version 7 yet                                                                                                    |

## Notes for the Backend Lead

Traps found while preparing the environment:

- **Session table:** if connect-pg-simple creates it by itself, `prisma migrate dev` sees an unknown table and offers to reset the database. Declare it in `schema.prisma` instead.
- **Login redirect:** express-session sends the headers before it has finished saving. Call `req.session.save()` and redirect in its callback.
- **Search:** the PostgreSQL extension `unaccent` handles French accents but leaves Arabic vowel marks in place.
- **Errors:** Express shows error details in development. The error handler from the sign-off (bug 4) is still to be written.

## Patched dependencies

Prisma 7.10.1 asks for versions of `effect` and `mysql2` that have known security problems. `overrides` in the root `package.json` replaces them with fixed versions. `npm ls` therefore calls them "invalid", which is expected. Remove the overrides when a newer Prisma 7 no longer needs them.

`allowScripts` lists the only two packages allowed to run a script during installation.
