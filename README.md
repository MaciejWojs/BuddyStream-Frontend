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

To see every screen without the backend, with a signed-in sample user, run `bun run dev:mock`.

Some screens use sample data from `app/mocks` even with the backend, because it has no endpoints for them
yet: streams, recordings, channels, search, notifications, following, moderators and reactions. Each
composable names the endpoint it expects; to connect it, replace the body of the composable.

## Type checking

```bash
bun run typecheck
```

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
