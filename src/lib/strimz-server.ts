import { StrimzClient } from '@strimz/sdk'

let cached: StrimzClient | null = null

/**
 * The server-side Strimz client. A `sk_test_` key talks to Strimz test mode on Arc testnet,
 * a `sk_live_` key to live mode; the SDK picks the API from the key.
 */
export function getStrimzServerClient(): StrimzClient {
  if (cached) return cached
  const apiKey = process.env.STRIMZ_SECRET_KEY
  if (!apiKey) {
    throw new Error('STRIMZ_SECRET_KEY is not set. Create a test secret key in the Strimz dashboard.')
  }
  cached = new StrimzClient({ apiKey, baseUrl: process.env.STRIMZ_API_URL || undefined })
  return cached
}

/** Strimz's hosted checkout for the key's mode, unless STRIMZ_CHECKOUT_URL overrides it. */
export function checkoutOrigin(): string {
  if (process.env.STRIMZ_CHECKOUT_URL) return process.env.STRIMZ_CHECKOUT_URL.replace(/\/+$/, '')
  return process.env.STRIMZ_SECRET_KEY?.startsWith('sk_live_')
    ? 'https://checkout.strimz.finance'
    : 'https://checkout-test.strimz.finance'
}
