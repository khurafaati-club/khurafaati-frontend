# syntax=docker/dockerfile:1

FROM node:24-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Pages are built with the product list from this API (the built-in list when it's empty) and link
# to this address. Both are public, and deploy.yml reads them from the Cloud Run service.
ARG CATALOG_API_URL=""
ARG NEXT_PUBLIC_SITE_URL=""
RUN npm run build

# Only the standalone server Next.js traced, not the whole node_modules.
FROM node:24-slim
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=8080
WORKDIR /app
COPY --from=build --chown=node:node /app/.next/standalone ./
ARG GIT_SHA=unknown
ENV GIT_SHA=$GIT_SHA
USER node
EXPOSE 8080
CMD ["node", "server.js"]
