# ── Stage 1: install deps + bake embedding model ──────────────────────────────
FROM node:20-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

# Pre-download Xenova model into .cache/xenova (baked into image layer)
ENV MONGO_URI=mongodb://localhost/warmup
ENV JWT_SECRET=warmup_build_only
ENV EMBEDDING_MODEL=Xenova/all-MiniLM-L6-v2
RUN node scripts/warmupModel.js

# ── Stage 2: lean runtime image ───────────────────────────────────────────────
FROM node:20-bookworm-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# onnxruntime needs glibc — bookworm-slim is sufficient
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/src ./src
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/.cache ./.cache

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=90s --retries=3 \
    CMD node -e "fetch('http://localhost:3000/users/me').catch(()=>process.exit(1))" || exit 1

CMD ["node", "src/app.js"]
