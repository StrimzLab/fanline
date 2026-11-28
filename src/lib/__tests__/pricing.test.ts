import { describe, expect, it } from 'vitest'
import { creatorByHandle, isTipAmount, PRO_MONTHLY, TIP_AMOUNTS } from '../pricing'

describe('Fanline prices', () => {
  it('offers tips of 1, 2 and 5 USDC and Pro at 5 USDC a month', () => {
    expect(TIP_AMOUNTS).toEqual(['1.00', '2.00', '5.00'])
    expect(PRO_MONTHLY).toBe('5.00')
  })

  it('accepts only the listed tip amounts', () => {
    expect(isTipAmount('1.00')).toBe(true)
    expect(isTipAmount('5.00')).toBe(true)
    for (const bad of ['5.01', '10.00', '0.50', '1', '5', 100, null, undefined]) {
      expect(isTipAmount(bad)).toBe(false)
    }
  })

  it('knows only the demo creators', () => {
    expect(creatorByHandle('temi.keys')?.name).toBe('Temi Adebayo')
    expect(creatorByHandle('someone.else')).toBeUndefined()
    expect(creatorByHandle(42)).toBeUndefined()
  })
})
