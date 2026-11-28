import { CREATORS } from './creators'

/** The demo's price list. Payments use free test USDC, and the server accepts nothing else. */
export const TIP_AMOUNTS = ['1.00', '2.00', '5.00'] as const
export type TipAmount = (typeof TIP_AMOUNTS)[number]
export const PRO_MONTHLY = '5.00'

export function isTipAmount(value: unknown): value is TipAmount {
  return typeof value === 'string' && (TIP_AMOUNTS as readonly string[]).includes(value)
}

export function creatorByHandle(handle: unknown) {
  return typeof handle === 'string' ? CREATORS.find((c) => c.handle === handle) : undefined
}
