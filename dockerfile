FROM node:22-alpine AS deps
WORKDIR /app

COPY package*.json ./

RUN npm ci --ignore-scripts

FROM node:22-alpine AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules

COPY package*.json ./
COPY tsconfig.json ./

COPY prisma ./prisma
COPY prisma.config.ts ./

COPY src ./src

ENV DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy"

RUN npx prisma generate

RUN npm run build


RUN npm prune --omit=dev

FROM node:22-alpine AS runner
RUN apk add --no-cache postgresql-client

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nodejs

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./


COPY --from=builder /app/dist ./dist

COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./

COPY docker-entrypoint.sh ./
COPY src/infra/db/seed.ts ./src/infra/db/seed.ts
RUN chmod +x docker-entrypoint.sh

USER nodejs
EXPOSE 3500
STOPSIGNAL SIGTERM

ENTRYPOINT ["./docker-entrypoint.sh"]
