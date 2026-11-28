import { NextResponse } from 'next/server'
import { getStrimzServerClient } from '@/lib/strimz-server'
import { dollarsToUsdcBaseUnits } from '@/lib/format'
import { creatorByHandle, isTipAmount, TIP_AMOUNTS } from '@/lib/pricing'
import { underRateLimit } from '@/lib/rate-limit'

/**
 * POST /api/tip
 *
 * Creates a Strimz payment session for a tip and returns its id. The browser then opens
 * Strimz's hosted checkout for that id. The secret key never leaves this server.
 */
export async function POST(req: Request) {
  if (!(await underRateLimit(req, 'tip'))) {
    return NextResponse.json({ error: 'Too many tips at once. Try again in a minute.' }, { status: 429 })
  }

  const body = (await req.json().catch(() => ({}))) as { amountDollars?: unknown; creatorHandle?: unknown }
  if (!isTipAmount(body.amountDollars)) {
    return NextResponse.json(
      { error: `Tips are ${TIP_AMOUNTS.join(', ')} USDC.` },
      { status: 400 },
    )
  }
  const creator = creatorByHandle(body.creatorHandle)
  if (!creator) {
    return NextResponse.json({ error: 'Unknown creator.' }, { status: 400 })
  }

  const site = process.env.NEXT_PUBLIC_FANLINE_URL || 'http://localhost:3200'
  try {
    const session = await getStrimzServerClient().paymentSessions.create({
      currency: 'USDC',
      amount: dollarsToUsdcBaseUnits(body.amountDollars),
      expiresInMinutes: 30,
      description: `Fanline tip for @${creator.handle}`,
      successUrl: `${site}/thanks?type=tip&amount=${body.amountDollars}`,
      cancelUrl: `${site}/cancelled?type=tip`,
      metadata: { source: 'fanline_demo', flow: 'tip', creatorHandle: creator.handle },
    })
    return NextResponse.json({
      sessionId: session.id,
      checkoutUrl: session.checkoutUrl,
      amountDollars: body.amountDollars,
    })
  } catch (err) {
    console.error('[fanline] tip session creation failed:', err)
    return NextResponse.json({ error: 'Strimz could not create the tip. Try again.' }, { status: 502 })
  }
}
