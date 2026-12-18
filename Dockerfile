FROM docker.io/oven/bun:1.4.5-alpine AS builder
WORKDIR /build

# `nuxt prepare` from postinstall needs the sources, and the build runs it anyway.
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --ignore-scripts

COPY . .
RUN NITRO_PRESET=bun bun --bun run build

FROM docker.io/oven/bun:1.4.5-alpine

WORKDIR /frontend

COPY --chown=root:root --from=builder /build/.output ./

ENV NODE_ENV=production PORT=3001
EXPOSE 3001

# The `bun` user. A number, so that Kubernetes can check it with `runAsNonRoot`.
USER 1000:1000

CMD ["bun", "server/index.mjs"]
