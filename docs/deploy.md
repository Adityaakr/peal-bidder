# Deploying the web app (Cloudflare)

The site is hosted on Cloudflare Workers, free plan: **https://peal-bidder.08quant.workers.dev** (try it: `/#/try`).
It moved from Vercel (`peal-bidder.vercel.app`), whose account is paused. `vercel.json` is kept, but Git deployments are switched off in it.

What runs where:

- `wrangler.jsonc`: Worker `peal-bidder`, static assets from `apps/web/dist`.
- `cf/worker.ts`: forwards `/api/qore/rest/*` to `https://api-testnet.qore.host` and `/api/qore/rpc/*` to `https://rpc-testnet.qore.host` (those endpoints send no CORS headers). Every other path is a static file.
- `apps/web/public/_headers`: the security headers and CSP, and the 60-second cache on `/live/*`, the same as in `vercel.json`.

Redeploy (needs `wrangler login` to the Cloudflare account):

```sh
pnpm install --frozen-lockfile
pnpm deploy:cf            # pnpm web:build, then wrangler deploy
pnpm exec playwright-core install --only-shell chromium   # once, for the smoke check
WEB_URL=https://peal-bidder.08quant.workers.dev pnpm web:smoke   # check the live site
```

Environment variables: none. The site holds no key, so none should be added.
