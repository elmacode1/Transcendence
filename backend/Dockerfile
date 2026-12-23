# Build context: the repository root (npm workspaces share one lockfile).

FROM node:24.24.0-slim AS base
# Prisma's migration engine needs OpenSSL, which the slim image does not include.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app
# Only the files that decide what gets installed: Docker reuses the slow
# `npm ci` layer until one of them changes.
COPY package.json package-lock.json .npmrc tsconfig.base.json ./
COPY shared/package.json shared/
COPY backend/package.json backend/prisma.config.ts backend/
COPY frontend/package.json frontend/
COPY backend/prisma backend/prisma
# Folders written at runtime must belong to the unprivileged `node` user.
RUN mkdir -p uploads backend/generated && chown node:node uploads backend/generated

FROM base AS development
ENV NODE_ENV=development
# The cache keeps downloads between builds: less network, faster rebuilds.
RUN --mount=type=cache,target=/root/.npm npm ci --workspace=@feedme/backend --workspace=@feedme/shared \
  && chown -R node:node backend/generated
COPY shared shared
COPY backend backend
WORKDIR /app/backend
USER node
CMD ["sh", "-c", "npx prisma generate && npx prisma migrate deploy && exec node --watch src/server.ts"]

FROM base AS production
ENV NODE_ENV=production
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev --workspace=@feedme/backend --workspace=@feedme/shared
COPY shared shared
COPY backend backend
WORKDIR /app/backend
USER node
CMD ["sh", "-c", "npx prisma migrate deploy && exec node src/server.ts"]
