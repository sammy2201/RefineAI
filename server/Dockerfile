FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
COPY server/package.json server/package.json
COPY client/package.json client/package.json
RUN npm ci
COPY scripts scripts
COPY server server
COPY client client
RUN npm run db:generate --workspace server && npm run build

FROM node:22-alpine
WORKDIR /app/server
ENV NODE_ENV=production
COPY --from=build /app/node_modules /app/node_modules
COPY --from=build /app/server/package.json ./package.json
COPY --from=build /app/server/prisma ./prisma
COPY --from=build /app/server/dist ./dist
COPY --from=build /app/server/public ./public
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/src/server.js"]
