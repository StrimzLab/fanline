import { getCloudflareContext } from '@opennextjs/cloudflare'

interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>
}

/**
 * True while this visitor is under the limit set by the FANLINE_LIMITER binding in
 * wrangler.jsonc. Each route gets its own count, keyed by the visitor's IP.
 */
export async function underRateLimit(req: Request, route: string): Promise<boolean> {
  const { env } = await getCloudflareContext({ async: true })
  const limiter = (env as unknown as { FANLINE_LIMITER?: RateLimiter }).FANLINE_LIMITER
  if (!limiter) throw new Error('FANLINE_LIMITER binding is missing; check wrangler.jsonc')
  const ip = req.headers.get('cf-connecting-ip') ?? 'unknown'
  const { success } = await limiter.limit({ key: `${route}:${ip}` })
  return success
}
