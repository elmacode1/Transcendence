_This project has been created as part of the 42 curriculum by &lt;login1&gt;, &lt;login2&gt;, &lt;login3&gt;, &lt;login4&gt;._

# FeedMe

> The sections marked **TODO** are required by the subject (chapter VI). Fill them in as you work, not on the last day.

## Description

FeedMe is a recipe-sharing web application. Users publish recipes with photos and PDFs, search them, like and comment live, add friends and chat, in English, French or Arabic.

The repository currently contains the technical foundation only.

## Instructions

You need Git, Make, and Docker with Compose 2.24.4 or newer. Then:

```bash
git clone git@github.com:elmacode1/Transcendence.git
cd Transcendence
make
```

Open <https://localhost:8443>. `make` creates your `.env` with random secrets if you do not have one.

- `make prod` runs the built version, without development tools.
- `make trust` removes the browser's certificate warning.
- `make help` lists every command.

New to the project? Follow [docs/ONBOARDING.md](docs/ONBOARDING.md).

## Technical stack

| Part           | Technology                                                    |
| -------------- | ------------------------------------------------------------- |
| Frontend       | React, TypeScript, Vite, Mantine, react-i18next               |
| Backend        | Node.js 24, Express 5, TypeScript, Socket.IO, express-session |
| Validation     | Zod, shared by both sides                                     |
| Database       | PostgreSQL 18 with Prisma 7                                   |
| Infrastructure | Docker Compose, Caddy, GitHub Actions                         |

The reasons are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Team information

**TODO:** login, role (Product Owner, Project Manager, Tech Lead, Developer) and responsibilities of each member.

## Project management

**TODO:** how work was divided, tools, communication channels. The Git rules are in [docs/GIT_WORKFLOW.md](docs/GIT_WORKFLOW.md).

## Database schema

**TODO:** tables, relations, key fields and types. Today there is one table, `session`, for login sessions.

## Features list

**TODO:** each feature, what it does, and who built it.

## Modules

**TODO:** each module, its points, why it was chosen, how it was implemented, and who built it.

## Individual contributions

**TODO:** what each member built, the difficulties met, and how they were solved.

## Resources

- [Docker Compose](https://docs.docker.com/compose/), [Caddy](https://caddyserver.com/docs/), [Express](https://expressjs.com/), [Prisma](https://www.prisma.io/docs), [Socket.IO](https://socket.io/docs/v4/), [Vite](https://vite.dev/guide/), [Mantine](https://mantine.dev/)

### Use of AI

- **Development environment:** Claude wrote and tested the first version of the workspaces, Docker, Caddy, Makefile, CI, application skeleton and documentation, following the team's architecture decisions.
