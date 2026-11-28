'use client'

import { StrimzProvider } from '@strimz/sdk-react'
import type { ReactNode } from 'react'

/**
 * Strimz's React context, so `useStrimzCheckout()` can open the hosted checkout. A `pk_test_`
 * key uses Strimz test mode (API and checkout); a `pk_live_` key uses live mode.
 */
export function StrimzClientProvider({ children }: { children: ReactNode }) {
  const key = process.env.NEXT_PUBLIC_STRIMZ_PUBLISHABLE_KEY
  if (!key && typeof window !== 'undefined') {
    throw new Error(
      'NEXT_PUBLIC_STRIMZ_PUBLISHABLE_KEY is not set. Create a test publishable key in the Strimz dashboard.',
    )
  }
  // The static prerender runs without env; a real deploy always has the key inlined.
  const publishableKey = key ?? 'pk_test_prerender_placeholder'
  return (
    <StrimzProvider
      publishableKey={publishableKey}
      apiBaseUrl={process.env.NEXT_PUBLIC_STRIMZ_API_URL || undefined}
      checkoutOrigin={process.env.NEXT_PUBLIC_STRIMZ_CHECKOUT_URL || undefined}
    >
      {children}
    </StrimzProvider>
  )
}
