'use client'

import { useState } from 'react'
import { useStrimzCheckout } from '@strimz/sdk-react'
import type { Creator } from '@/lib/creators'
import { TIP_AMOUNTS, type TipAmount } from '@/lib/pricing'
import { CreatorAvatar } from './CreatorAvatar'

interface TipWidgetProps {
  creator: Creator
}

/**
 * The tip flow:
 *   1. Pick 1, 2 or 5 USDC.
 *   2. POST /api/tip, and the server creates a Strimz payment session.
 *   3. `useStrimzCheckout()` opens Strimz's hosted checkout in a new tab and listens for
 *      the result.
 *   4. On success the widget shows a receipt.
 *
 * `useStrimzCheckout` is used instead of `<StrimzPayButton>` so the button matches Fanline's
 * own styling.
 */
export function TipWidget({ creator }: TipWidgetProps) {
  const creatorHandle = creator.handle
  const [amount, setAmount] = useState<TipAmount>('2.00')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<{
    txHash?: string
    amountDollars: string
    name: string
  } | null>(null)

  const chosenAmount = amount

  const checkout = useStrimzCheckout({
    mode: 'popup',
    onSuccess: (txHash) => {
      setConfirmed({ txHash, amountDollars: chosenAmount, name: creator.name })
    },
    onError: (err) => setError(err.message),
  })

  async function tip() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/tip', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ amountDollars: chosenAmount, creatorHandle }),
      })
      const body = await res.json()
      if (!res.ok) throw new Error(body.error ?? 'Something went wrong')
      checkout.open(body.sessionId)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to prepare tip')
    } finally {
      setLoading(false)
    }
  }

  if (confirmed) {
    return (
      <div className="card rounded-3xl p-8 text-center" role="status">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-green-500/10 text-green-500">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-6 w-6"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 12l5 5L20 7" />
          </svg>
        </div>
        <h3 className="font-display mt-5 text-2xl font-bold">Tip sent</h3>
        <p className="muted mt-2 text-sm">
          Your {confirmed.amountDollars} test USDC tip for {confirmed.name} went through on Arc
          testnet. Fanline is a demo, so it went to the Fanline demo account.
        </p>
        {confirmed.txHash && (
          <p className="mt-4 break-all rounded-lg bg-black/5 p-2 font-mono text-[10px] dark:bg-white/5">
            tx: {confirmed.txHash}
          </p>
        )}
        <button
          onClick={() => setConfirmed(null)}
          className="text-brand-500 hover:text-brand-600 mt-6 text-sm font-semibold"
        >
          Send another tip
        </button>
      </div>
    )
  }

  return (
    <div className="card rounded-3xl p-7 shadow-[0_30px_70px_-40px_rgb(30_16_51/0.55)]">
      <div className="flex items-center gap-3">
        <CreatorAvatar creator={creator} size={44} />
        <div className="min-w-0">
          <h3 className="font-display truncate text-2xl font-bold leading-tight">
            Tip {creator.name.split(' ')[0]}
          </h3>
          <p className="muted truncate text-sm">
            {creator.craft} · {creator.city}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        {TIP_AMOUNTS.map((preset) => {
          const active = amount === preset
          return (
            <button
              key={preset}
              type="button"
              aria-pressed={active}
              onClick={() => setAmount(preset)}
              className={
                'rounded-xl border px-4 py-3 text-left transition ' +
                (active
                  ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-300'
                  : 'hover:border-brand-500/60 border-[hsl(var(--border))]')
              }
            >
              <span className="block text-lg font-semibold">{preset}</span>
              <span className="muted block text-[10px]">test USDC</span>
            </button>
          )
        })}
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-red-500/10 p-2 text-xs text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}

      <div className="mt-6">
        <button
          type="button"
          disabled={loading}
          onClick={tip}
          className="btn btn-primary w-full"
        >
          {loading ? 'Preparing…' : `Tip ${chosenAmount} USDC`}
        </button>
        {checkout.status === 'open' && (
          <p className="muted mt-3 text-center text-xs" role="status">
            Finish in the Strimz tab. Closed it? Press the button to open it again.
          </p>
        )}
      </div>

      <p className="muted mt-4 text-center text-xs">
        Payments by <span className="text-ink font-semibold">Strimz</span>. No network fee for you.
      </p>
    </div>
  )
}
