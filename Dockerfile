# Pluto — production image. Build: docker build -t pluto .  Run: docker run -p 8097:8097 -e GROQ_API_KEY=gsk_... -v pluto-data:/data pluto
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=8097 DATA_DIR=/data
COPY package*.json ./
RUN npm ci --omit=dev && mkdir -p /data
COPY --from=build /app/dist ./dist
COPY server.js ./
COPY api ./api
EXPOSE 8097
HEALTHCHECK CMD wget -qO- http://localhost:${PORT}/api/health || exit 1
CMD ["node", "server.js"]
