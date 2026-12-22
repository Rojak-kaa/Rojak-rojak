FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY shared/ shared/
COPY server/ server/
ENV NODE_ENV=production COOKIE_SECURE=1 ROJAK_DB=/data/rojak.sqlite PORT=3001
EXPOSE 3001
CMD ["node", "server/index.js"]
