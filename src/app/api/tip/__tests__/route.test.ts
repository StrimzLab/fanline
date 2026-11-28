import { beforeEach, describe, expect, it, vi } from 'vitest'

const limit = vi.fn()
const create = vi.fn()
vi.mock('@/lib/rate-limit', () => ({ underRateLimit: () => limit() }))
vi.mock('@/lib/strimz-server', () => ({
  getStrimzServerClient: () => ({ paymentSessions: { create } }),
}))

const { POST } = await import('../route')

const tip = (body: unknown) =>
  POST(new Request('https://fanline.test/api/tip', { method: 'POST', body: JSON.stringify(body) }))

describe('POST /api/tip', () => {
  beforeEach(() => {
    limit.mockReset().mockResolvedValue(true)
    create.mockReset().mockResolvedValue({ id: 'ps_1', checkoutUrl: 'https://checkout.test/pay/ps_1' })
  })

  it('creates a 5 USDC tip for a demo creator', async () => {
    const res = await tip({ amountDollars: '5.00', creatorHandle: 'temi.keys' })
    expect(res.status).toBe(200)
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ amount: '5000000', currency: 'USDC', description: 'Fanline tip for @temi.keys' }),
    )
  })

  it('refuses an amount that is not on the list', async () => {
    const res = await tip({ amountDollars: '50.00', creatorHandle: 'temi.keys' })
    expect(res.status).toBe(400)
    expect(create).not.toHaveBeenCalled()
  })

  it('refuses a creator who is not on Fanline', async () => {
    const res = await tip({ amountDollars: '1.00', creatorHandle: '<script>' })
    expect(res.status).toBe(400)
    expect(create).not.toHaveBeenCalled()
  })

  it('answers 429 once the visitor is over the limit', async () => {
    limit.mockResolvedValue(false)
    const res = await tip({ amountDollars: '1.00', creatorHandle: 'temi.keys' })
    expect(res.status).toBe(429)
    expect(create).not.toHaveBeenCalled()
  })
})
