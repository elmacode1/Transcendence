# Build context: the repository root (npm workspaces share one lockfile).

FROM node:24.24.0-slim AS development
WORKDIR /app
COPY package.json package-lock.json .npmrc tsconfig.base.json ./
COPY shared/package.json shared/
COPY backend/package.json backend/
COPY frontend/package.json frontend/
# The cache keeps downloads between builds: less network, faster rebuilds.
RUN --mount=type=cache,target=/root/.npm npm ci --workspace=@feedme/frontend --workspace=@feedme/shared \
  && mkdir -p node_modules/.vite frontend/node_modules \
  && chown node:node node_modules/.vite frontend/node_modules
COPY shared shared
COPY frontend frontend
WORKDIR /app/frontend
USER node
CMD ["npx", "vite"]

FROM development AS build
USER root
RUN npx vite build

# In production there is no Vite server: Caddy serves the built files itself.
FROM caddy:2.11.9-alpine AS production
COPY infra/caddy/Caddyfile infra/caddy/routes.caddy /etc/caddy/
COPY infra/caddy/frontend.prod.caddy /etc/caddy/frontend.caddy
COPY --from=build /app/frontend/dist /srv
