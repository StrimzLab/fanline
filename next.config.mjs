import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
}

// Gives `next dev` the bindings from wrangler.jsonc, such as the rate limiter. Only in dev:
// it starts a local Workers runtime that would keep `next build` and `next typegen` running.
if (process.argv.includes('dev')) initOpenNextCloudflareForDev()

export default nextConfig
