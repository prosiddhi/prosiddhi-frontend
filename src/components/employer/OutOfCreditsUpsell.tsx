'use client'

// "You need an active plan" card (PJP-179). Shown in place of the job form when the
// employer has no running plan and no old Job Posts (proactive), or after the BE
// returns 402 INSUFFICIENT_POST_CREDITS on publish (reactive backstop — the server owns
// enforcement). Since the monthly plans (2026-12) there is no top-up and no trial: the
// owner is sent to the plans page; a member is told to ask the owner.

import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { Wallet } from 'lucide-react'
// Aliased: `Wallet` is already the lucide icon imported above.
import type { Wallet as CreditWalletData } from '@/lib/api'

/**
 * @param wallet the caller's already-loaded wallet. Passed in rather than
 * re-fetched: `useCredits()` is uncached, so a second call here duplicated the
 * request. `undefined` (it failed to load) keeps the owner wording.
 */
export function OutOfCreditsUpsell({ wallet }: { wallet?: CreditWalletData | null }) {
  const { t } = useTranslation()
  // Buying is owner-only on the backend. A known MEMBER is told who can; with no wallet at all the
  // role is unknown, so the plans link stays (/employer/plans applies the same owner check itself).
  const isMember = !!wallet && wallet.role !== 'OWNER'

  return (
    <div className="max-w-xl mx-auto bg-white border border-[#dddddd] rounded-[12px] p-8 text-center">
      <div className="w-14 h-14 rounded-full bg-[#e3f5ff] flex items-center justify-center mx-auto mb-4 text-[#236987]">
        <Wallet className="w-7 h-7" />
      </div>
      <h2 className="text-xl font-semibold text-black mb-2">{t('employer:postGate.title')}</h2>
      <p className="text-sm text-[#717182] mb-6">{t(isMember ? 'employer:postGate.bodyMember' : 'employer:postGate.body')}</p>
      {!isMember && (
        <Link
          href="/employer/plans"
          className="inline-flex items-center justify-center px-6 py-2.5 bg-primary-50 text-primary-100 rounded-lg hover:bg-primary-60 transition-colors text-sm font-medium"
        >
          {t('employer:postGate.viewPlans')}
        </Link>
      )}
    </div>
  )
}

export default OutOfCreditsUpsell
