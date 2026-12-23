# Getting started

## 1. Install the tools

- **Git** and **Make**
- **Docker**: Docker Desktop on macOS; Docker Engine with the Compose plugin on Linux. `docker compose version` must show 2.24.4 or newer.
- **Node.js 24**: used by your editor and by `make check`. The app itself runs in Docker.

## 2. Start the app

```bash
git clone git@github.com:elmacode1/Transcendence.git
cd Transcendence
make
npm ci
```

`make` ends with `FeedMe is ready: https://localhost:8443`. The first run downloads the images; later ones are much faster. `npm ci` gives your editor the types of every library.

## 3. Your `.env` file

`make` creates `.env` from `.env.example` and generates random passwords. You have nothing to fill in today.

- Never commit or share `.env`. Everyone has different values, and that is fine.
- When the 42 login is built, its owner will tell you what to put in `FORTYTWO_CLIENT_ID` and `FORTYTWO_CLIENT_SECRET`.
- If `make` says a variable is missing after a `git pull`, copy that line from `.env.example` and give it a value.

## 4. Trust the certificate

Your browser does not know our local certificate, so it shows a warning. Run this once:

```bash
make trust
```

- **macOS**: enter your password, then quit and reopen the browser. Firefox may need the manual import described for Linux.
- **Linux**: the command tells you which file to import in the browser. No `sudo` needed, so it also works on school computers.

You need to do it again only after `make fclean`, which creates a new certificate.

## 5. Check that everything works

Open <https://localhost:8443>. You should see three green badges: **API connected**, **Database connected** and **Real-time connected**. From the terminal:

```bash
make smoke
```

Every line must start with `ok`.

## 6. Write code

Save a file and the change appears by itself: the browser updates, or the backend restarts.

| I want to add               | Where                                                                          |
| --------------------------- | ------------------------------------------------------------------------------ |
| An API route                | `backend/src/modules/<feature>/`, then register it in `app.ts`                 |
| A page or component         | `frontend/src/features/<feature>/`                                             |
| A text on the screen        | `frontend/src/i18n/locales/`: `en.json`, `fr.json`, `ar.json`                  |
| A validation schema or type | `shared/src/<feature>.ts`, then export it in `index.ts`                        |
| A real-time event           | Its type in `shared/src/socket-events.ts`, its code in `backend/src/realtime/` |
| A table                     | `backend/prisma/schema.prisma`, then `make migrate`                            |

Relative imports include the extension: `import { env } from "./env.ts"`. Node runs our TypeScript files directly and needs the exact file name.

Always call the API with a relative address, such as `fetch("/api/recipes")`. It then goes through Caddy with the session cookie.

Before opening a pull request:

```bash
make check
make test
```

`npm run format` fixes formatting errors.

### Add a library

```bash
npm install <library> -w @feedme/frontend
make
```

Use `-w @feedme/backend` for the backend. `make` is needed because libraries live inside the Docker image. Commit both `package.json` and `package-lock.json`.

### Change the database

Edit `backend/prisma/schema.prisma`, then:

```bash
make migrate name=add_recipes
npx -w @feedme/backend prisma generate
```

The first command creates the migration, applies it and restarts the backend. The second updates the types in your editor. Migrations from teammates are applied automatically when the backend starts.

## 7. Stop and restart

| Command       | Effect                                         | Your data   |
| ------------- | ---------------------------------------------- | ----------- |
| `make down`   | Stops the app                                  | Kept        |
| `make up`     | Starts it again without rebuilding             | Kept        |
| `make re`     | Rebuilds and restarts                          | Kept        |
| `make clean`  | Removes our containers and images              | Kept        |
| `make fclean` | Asks for confirmation, then removes everything | **Deleted** |

After a `git pull`, run `make`.

## 8. Common problems

**`Docker is not running`**: open Docker Desktop, wait until it is ready, and try again. On Linux: `sudo systemctl start docker`.

**`Startup failed`**: run `make logs s=backend`. The last lines usually name the cause.

**`port is already allocated`**: another program uses port 8443. Find it with `lsof -i :8443`.

**`password authentication failed` or `P1000`**: your `.env` changed after the database was created, and PostgreSQL keeps its first password. Put the old password back, or run `make fclean` and `make` if you can lose your local data.

**`Cannot find package`**: a teammate added a library. Run `make`, and `npm ci` for your editor.

**`Cannot find module '../../generated/prisma/client.ts'` in the editor**: run `npm ci`.

**Changes do not appear**: only `src/`, `test/`, `public/`, `index.html` and `prisma/` update live. After changing another file, run `make`. After changing the Caddy files, run `docker compose restart caddy`.

**The certificate warning is back**: run `make trust` again and fully quit the browser.

**Login does not remember me**: use `https://localhost:8443`, not another address. The cookie is sent over HTTPS only.

**`npm audit` reports problems**: do not run `npm audit fix --force`. It installs Prisma 8, which the team decided not to use. See [ARCHITECTURE.md](ARCHITECTURE.md#known-limits).
