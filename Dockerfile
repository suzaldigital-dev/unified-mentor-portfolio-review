# Single-service image: Express API + built React SPA
FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json* ./
COPY server/package.json server/package-lock.json* ./server/
COPY client/package.json client/package-lock.json* ./client/

RUN npm ci --no-audit --no-fund \
  && npm --prefix server ci --no-audit --no-fund --omit=dev \
  && npm --prefix client ci --no-audit --no-fund

COPY client ./client
RUN npm --prefix client run build

FROM node:22-bookworm-slim AS runtime

ENV NODE_ENV=production
ENV PORT=5000
ENV DB_PATH=/data/app.db
ENV UPLOADS_DIR=/data/uploads

WORKDIR /app

COPY --from=build /app/server/package.json ./server/package.json
COPY --from=build /app/server/node_modules ./server/node_modules
COPY --from=build /app/server/src ./server/src
COPY --from=build /app/client/dist ./client/dist

RUN mkdir -p /data/uploads && chown -R node:node /data

USER node

EXPOSE 5000
VOLUME ["/data"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 5000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server/src/index.js"]
