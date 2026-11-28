import { NextResponse } from 'next/server'
import { getStrimzServerClient, checkoutOrigin } from '@/lib/strimz-server'
import { dollarsToUsdcBaseUnits } from '@/lib/format'
import { PRO_MONTHLY } from '@/lib/pricing'
import { underRateLimit } from '@/lib/rate-limit'

/**
 * POST /api/subscribe
 *
 * Finds or creates the Fanline Pro plan on Strimz and returns the hosted checkout URL for
 * it. Plans persist, so the first call creates it and later calls reuse it by handle.
 */
const PLAN_HANDLE = 'fanline-pro-monthly-5'

async function findOrCreatePlan() {
  const strimz = getStrimzServerClient()
  const existing = await strimz.subscriptionPlans.list({ limit: 100 })
  const found = existing.data.find(
    (p) => (p.metadata as Record<string, unknown> | null)?.handle === PLAN_HANDLE,
  )
  if (found) return found

  return strimz.subscriptionPlans.create({
    name: 'Fanline Pro',
    description: 'Ad-free listening, early access and VIP DMs. A demo plan.',
    currency: 'USDC',
    amount: dollarsToUsdcBaseUnits(PRO_MONTHLY),
    interval: 'monthly',
    intervalCount: 1,
    metadata: { handle: PLAN_HANDLE, source: 'fanline_demo' },
  })
}

export async function POST(req: Request) {
  if (!(await underRateLimit(req, 'subscribe'))) {
    return NextResponse.json({ error: 'Too many requests. Try again in a minute.' }, { status: 429 })
  }
  try {
    const plan = await findOrCreatePlan()
    return NextResponse.json({
      planId: plan.id,
      planName: plan.name,
      checkoutUrl: `${checkoutOrigin()}/sub/${plan.id}`,
    })
  } catch (err) {
    console.error('[fanline] subscription plan setup failed:', err)
    return NextResponse.json({ error: 'Strimz could not set up Pro. Try again.' }, { status: 502 })
  }
}
