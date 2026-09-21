FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
COPY client/package*.json client/
COPY server/package*.json server/
RUN npm ci
COPY server server
RUN npm run build --workspace server

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
COPY server/package*.json server/
RUN npm ci --omit=dev
COPY --from=build /app/server/dist server/dist
EXPOSE 3001
CMD ["node", "server/dist/index.js"]