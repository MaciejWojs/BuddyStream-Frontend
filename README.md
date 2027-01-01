# Nuxt Minimal Starter

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the backend first (it listens on `http://localhost:3000` by default). The browser calls it directly,
so it has to allow `http://localhost:3001` in CORS, with credentials. To use another address, copy
`.env.example` to `.env` and change `NUXT_PUBLIC_API_BASE`.

Start the development server on `http://localhost:3001`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

Recordings appear only when the backend is connected to the bucket that IVS writes to.
Notifications come from `GET /events`. The backend does not store them, so only the tab remembers them.

## Requests to the backend

The composables `use…Api` list the requests by what they are about, for example `useStreamsApi().get(id)`. `read` checks
the answer with a Zod schema from `app/utils/responseSchemas.ts`, `send` does not look at it. The schemas are written by
hand, so after a change in the backend change them too. What goes over Socket.IO is described in `app/types/chat.ts`.

## Checks

```bash
bun run format:check
bun run lint
bun run typecheck
bun run test
```

`lint` runs `bun lint` for the scripts and ESLint for the templates, which Bun cannot read. `typecheck` also finds
unknown components and unused variables. `bun run format` and `bun run lint:fix` rewrite files.

The tests in `tests/nuxt` run in Vitest with the Nuxt environment, so auto-imports work there as in the app.

The tests in `tests/e2e` open the app in Chromium. They need only Docker: Testcontainers starts the last released
backend and media worker for them, with an empty PostgreSQL, Valkey and S3, an administrator and two accounts that are live. They use ports
3100–3102, so `bun run dev` can run at the same time.

```bash
bunx playwright install --only-shell chromium
bun run test:e2e
```

To test with a branch of the backend, build its images and pass their names:

```bash
docker build --tag backend:branch ../backend
docker build --tag media-worker:branch ../backend/media-worker
BACKEND_IMAGE=backend:branch WORKER_IMAGE=media-worker:branch bun run test:e2e
```

[Bombadil](https://github.com/antithesishq/bombadil) uses the same app at random, as a guest, a viewer, a viewer on a
phone and a streamer. `tests/exploration/specification.ts` says what must never happen. It runs every night and by hand
in GitHub Actions, and a broken rule leaves a trace there:

```bash
bunx playwright install chromium
MINUTES=1 bun run test:explore
bunx bombadil browser inspect test-results/exploration/<test>/trace
```

Husky runs all but these before a commit and checks that its message is a conventional one.

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.

## Docker image

The image runs the production build on Bun, as a non-root user, on port 3001:

```bash
docker build -t buddy-stream-frontend .

docker run --rm -p 3001:3001 \
  -e NUXT_API_BASE=http://host.docker.internal:3000/api/v1 \
  -e NUXT_PUBLIC_API_BASE=http://localhost:3000/api/v1 \
  -e NUXT_PUBLIC_ASSETS_BASE=http://localhost:4566/platforma-local \
  buddy-stream-frontend
```

Addresses are read at start, so one image works in every environment. `NUXT_PUBLIC_API_BASE` is for the
browser. `NUXT_API_BASE` is for the server during SSR, and is needed only when the container cannot reach
the public address, as above, where `localhost` would be the container itself.
