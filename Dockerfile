# syntax=docker/dockerfile:1.7

# ---------- Build stage ----------
FROM node:24-alpine AS builder
WORKDIR /app

# Install deps with cached layer
COPY package.json package-lock.json ./
RUN npm ci

# Build the SvelteKit app (adapter-node -> /app/build)
COPY . .
RUN npm run build

# Strip dev deps for the runtime image
RUN npm prune --omit=dev

# ---------- Runtime stage ----------
FROM node:24-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000 \
    BODY_SIZE_LIMIT=5M

# Run as the unprivileged `node` user shipped in the base image
USER node

COPY --chown=node:node --from=builder /app/build         ./build
COPY --chown=node:node --from=builder /app/node_modules  ./node_modules
COPY --chown=node:node --from=builder /app/package.json  ./package.json

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "build"]
