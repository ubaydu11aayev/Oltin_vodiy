# Railway: the API and the web app in one service, on one address.
# Build context is the repository root. The API serves the web app from ./public
# (see backend/src/main.ts), so the browser uses /api/v1 and /socket.io on the same site.

FROM node:22-alpine AS web
WORKDIR /web
ENV ELECTRON_SKIP_BINARY_DOWNLOAD=1
COPY desktop/package*.json ./
RUN npm ci
COPY desktop ./
RUN npm run build

FROM node:22-alpine AS api
WORKDIR /app
COPY backend/package*.json ./
COPY backend/prisma ./prisma/
RUN npm ci
RUN npx prisma generate
COPY backend ./
RUN npm run build

FROM node:22-alpine
RUN apk add --no-cache openssl
WORKDIR /app
ENV NODE_ENV=production
COPY --from=api /app/package*.json ./
COPY --from=api /app/node_modules ./node_modules
COPY --from=api /app/dist ./dist
COPY --from=api /app/prisma ./prisma
COPY --from=web /web/dist ./public
USER node
EXPOSE 3000
# The repository has no migration files, so the schema is applied with `db push`.
# It stops (and the deploy fails) instead of dropping data if a change would lose any.
CMD ["sh", "-c", "npx prisma db push --skip-generate && node dist/src/main"]
