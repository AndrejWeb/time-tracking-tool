FROM node:20-alpine

RUN apk add --no-cache openssl

WORKDIR /app

COPY api/package*.json ./
COPY api/prisma ./prisma/

RUN npm install --no-audit --no-fund

RUN npx prisma generate

COPY api/ .

RUN npx tsc || true

COPY docker/api/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

CMD ["/entrypoint.sh"]
