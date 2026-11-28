# Fanline

Fanline is a small demo creator platform. Fans tip creators and subscribe to a monthly Pro plan, and the payments run through [Strimz](https://strimz.finance) in USDC.

It's a working example of a Strimz integration that you can read, run and copy. The live demo runs in Strimz **test mode** on Arc testnet: the creators are fictional and payments use free test USDC, so nothing costs real money.

**Try it:** [fanline.strimz.finance](https://fanline.strimz.finance)

## How a payment flows

```
Browser                     Fanline server               Strimz
───────                     ──────────────               ──────
Tip 2 USDC     ──POST /api/tip──▶  checks amount,
                                   creator, rate limit
                                   paymentSessions.create ──▶  session
               ◀── sessionId ────
useStrimzCheckout().open(sessionId) ─────────────────────▶  hosted checkout
               ◀────────────── success (tx hash) ─────────
```

The secret key stays on the server. The browser only ever sees a session id and a publishable key.

## Where to look

| File | What it shows |
| --- | --- |
| [`src/lib/strimz-server.ts`](src/lib/strimz-server.ts) | The server-side `StrimzClient`. A `sk_test_` key uses test mode and a `sk_live_` key live mode, so there's no API URL to set. |
| [`src/app/api/tip/route.ts`](src/app/api/tip/route.ts) | Creating a one-time payment session, after checking the amount, the creator and the visitor's rate limit. |
| [`src/app/api/subscribe/route.ts`](src/app/api/subscribe/route.ts) | Finding or creating a monthly subscription plan, and linking to its hosted checkout. |
| [`src/components/StrimzClientProvider.tsx`](src/components/StrimzClientProvider.tsx) | `StrimzProvider` from `@strimz/sdk-react`, set up with a publishable key. |
| [`src/components/TipWidget.tsx`](src/components/TipWidget.tsx) | Opening the hosted checkout with `useStrimzCheckout()` and reacting to the result. |
| [`src/lib/pricing.ts`](src/lib/pricing.ts) | The demo's price list: tips of 1, 2 or 5 USDC and Pro at 5 USDC a month. The server accepts only these. |
| [`src/lib/rate-limit.ts`](src/lib/rate-limit.ts) | A per-visitor limit using Cloudflare's rate limiting binding. |

## Run it yourself

You need Node.js 20+, pnpm and a Strimz account.

1. **Create test keys.** Sign up at [app.strimz.finance](https://app.strimz.finance), switch the dashboard to **Test**, and create a secret key (`sk_test_…`) and a publishable key (`pk_test_…`) in **API keys**.
2. **Configure.** Copy `.env.example` to `.env.local` and paste in the two keys.
3. **Start it.**

   ```sh
   pnpm install
   pnpm dev
   ```

   Open [http://localhost:3200](http://localhost:3200).
4. **Get test USDC.** At [faucet.circle.com](https://faucet.circle.com), choose **Arc Testnet** and **USDC**, and send some to the wallet you'll pay from. Use a different wallet from your Strimz account's own.
5. **Tip a creator** and pay in the checkout. The payment shows up in your Strimz dashboard under **Payment links** and **Transactions**.

How test mode works, and how to go live by swapping keys: [Test mode and live mode](https://docs.strimz.finance/docs/testing).

## Deploy to Cloudflare Workers

Fanline runs on Cloudflare Workers through [OpenNext](https://opennext.js.org/cloudflare).

1. Create a Worker named `strimz-fanline` from this repository (Workers & Pages → Create → Import a repository).
   - **Build command:** `pnpm install --frozen-lockfile && pnpm build:cloudflare`
   - **Deploy command:** `pnpm exec opennextjs-cloudflare deploy`
2. Set build variables: `NEXT_PUBLIC_STRIMZ_PUBLISHABLE_KEY` and `NEXT_PUBLIC_FANLINE_URL`.
3. Set the secret `STRIMZ_SECRET_KEY` (Settings → Variables and secrets, type Secret).
4. The rate limiter is declared in [`wrangler.jsonc`](wrangler.jsonc) and needs no extra setup.

If you deploy under another Worker name, change `name` and the self-reference service in `wrangler.jsonc` to match.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Local development on port 3200 |
| `pnpm test` | Unit tests for the price rules and the tip route |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript |
| `pnpm build:cloudflare` | Production build for Workers |

## Learn more

- [Strimz docs](https://docs.strimz.finance/docs)
- [`@strimz/sdk`](https://www.npmjs.com/package/@strimz/sdk) and [`@strimz/sdk-react`](https://www.npmjs.com/package/@strimz/sdk-react) on npm

## Licence

[MIT](LICENSE)
