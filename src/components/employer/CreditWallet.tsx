'use client'

// Employer plan card on the dashboard (PJP-178). Since the monthly plans (2026-12) it shows
// the plan that is running — name, users, end date, unlimited posts, today's unlock count — or
// "No active plan". Old Job Posts / Candidate Unlocks from earlier purchases show only while
// above 0, as a small line. Data from GET /api/employers/me/credits via useCredits().
//
// Every new field is optional: against a backend older than this release `wallet.unlimited` is
// undefined, and the card falls back to the two balance tiles it always had.

import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { FileText, Unlock, Loader2, AlertCircle, Plus, Receipt, ClipboardList, Clock } from 'lucide-react'
import { formatShortDate } from '@/lib/jobFormat'
import { useCredits } from '@/hooks/useCredits'
import type { TFunction } from 'i18next'
import type { Wallet } from '@/lib/api'

// Within a week of the plan ending the owner is nudged to buy again. After it ended, the 3 days
// of grace are announced. Both read from the plan window the server sends (`planExpiresAt` is null
// when none is running, `inGracePeriod` is true after the last one lapsed).
const NUDGE_DAYS = 7

function planEndNotice(wallet: Wallet): { level: 'soon' | 'expired'; date: string } | null {
  if (wallet.inGracePeriod) return { level: 'expired', date: '' }
  if (!wallet.planExpiresAt) return null
  const ends = new Date(wallet.planExpiresAt).getTime()
  if (Number.isNaN(ends)) return null
  // Past the end and past the grace: the card already says "No active plan", so say nothing more.
  if (ends <= Date.now()) return null
  const days = Math.ceil((ends - Date.now()) / 86400000)
  return days <= NUDGE_DAYS ? { level: 'soon', date: formatShortDate(wallet.planExpiresAt) } : null
}

// "2 Job Posts, 1 Candidate Unlock": only the balances above 0.
function earlierCredits(wallet: Wallet, t: TFunction): string {
  const parts: string[] = []
  if (wallet.post.balance > 0) parts.push(`${wallet.post.balance} ${t('employer:wallet.postCredits', { count: wallet.post.balance })}`)
  if (wallet.download.balance > 0) {
    parts.push(`${wallet.download.balance} ${t('employer:wallet.downloadCredits', { count: wallet.download.balance })}`)
  }
  return parts.join(', ')
}

function Tile({
  icon,
  label,
  balance,
  expiry,
}: {
  icon: React.ReactNode
  label: string
  balance: number
  expiry: string | null
}) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center gap-4">
      <div className="w-11 h-11 rounded-lg bg-[#e3f5ff] flex items-center justify-center flex-shrink-0 text-[#236987]">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold text-black leading-tight">{balance}</p>
        <p className="text-xs sm:text-sm text-[#717182]">{label}</p>
        {expiry && (
          <p className="text-xs text-[#717182] mt-0.5">{t('employer:wallet.expires', { date: expiry })}</p>
        )}
      </div>
    </div>
  )
}

export function CreditWallet({ className }: { className?: string }) {
  const { t } = useTranslation()
  const { wallet, loading, error, reload } = useCredits()
  // Buying is owner-only on the backend. Unknown role (loading / error) → no button.
  const canBuy = wallet?.role === 'OWNER'

  return (
    <div className={`bg-white border border-[#dddddd] rounded-[10px] p-5 sm:p-6 ${className ?? ''}`}>
      <div className="flex items-center justify-between mb-4 gap-3">
        <h2 className="text-lg sm:text-xl font-semibold text-black">{t('employer:wallet.title')}</h2>
        {canBuy && (
          <Link
            href="/employer/plans"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 text-primary-100 rounded-lg hover:bg-primary-60 transition-colors text-sm whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            {t('employer:wallet.renew')}
          </Link>
        )}
      </div>

      {loading && (
        <div className="flex items-center gap-2 py-4 text-[#717182]">
          <Loader2 className="w-5 h-5 animate-spin text-primary-50" />
          <span className="text-sm">{t('employer:wallet.loading')}</span>
        </div>
      )}

      {!loading && error && (
        <div className="flex items-center gap-3 py-4 text-sm">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <span className="text-red-600">{t('employer:wallet.error')}</span>
          <button type="button" onClick={reload} className="text-primary-50 underline hover:no-underline">
            {t('buttons.retry')}
          </button>
        </div>
      )}

      {!loading && !error && wallet && (
        <>
          {wallet.unlimited === undefined ? (
            // An older backend: no plan fields, so show the two balances as before.
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* `count` is required, not decorative: the tile renders
                  "{balance} {label}", so a static plural noun printed
                  "1 Job Posts". i18next picks _one/_other from this. */}
              <Tile
                icon={<FileText className="w-5 h-5" />}
                label={t('employer:wallet.postCredits', { count: wallet.post.balance })}
                balance={wallet.post.balance}
                expiry={formatShortDate(wallet.post.expiresAt)}
              />
              <Tile
                icon={<Unlock className="w-5 h-5" />}
                label={t('employer:wallet.downloadCredits', { count: wallet.download.balance })}
                balance={wallet.download.balance}
                expiry={formatShortDate(wallet.download.expiresAt)}
              />
            </div>
          ) : wallet.currentPlan ? (
            <div className="space-y-1">
              <p className="text-base sm:text-lg font-semibold text-black">
                {[
                  wallet.currentPlan.name,
                  t('employer:plans.users', { count: wallet.currentPlan.seats }),
                  t('employer:wallet.planUntil', { date: formatShortDate(wallet.currentPlan.expiresAt) }),
                ].join(' · ')}
              </p>
              <p className="text-sm text-[#717182]">{t('employer:plans.unlimitedPosts')}</p>
              <p className="text-sm text-[#717182]">
                {wallet.dailyUnlockLimit != null
                  ? t('employer:wallet.unlocksToday', { used: wallet.unlocksUsedToday ?? 0, limit: wallet.dailyUnlockLimit })
                  : t('employer:plans.unlimitedUnlocks')}
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-base sm:text-lg font-semibold text-black">{t('employer:wallet.noPlan')}</p>
              <p className="text-sm text-[#717182]">
                {t(canBuy ? 'employer:wallet.noPlanBody' : 'employer:myPlans.ownerBuysNote')}
              </p>
            </div>
          )}

          {/* Old credits show only while they last, so a plan customer is not shown two zeros. */}
          {wallet.unlimited !== undefined && (wallet.post.balance > 0 || wallet.download.balance > 0) && (
            <p className="text-xs text-[#717182] mt-3">{t('employer:wallet.earlier', { items: earlierCredits(wallet, t) })}</p>
          )}

          {(() => {
            const notice = planEndNotice(wallet)
            if (!notice) return null
            return (
              <div
                className={`mt-4 flex flex-wrap items-center gap-2 px-3 py-2 rounded-lg text-sm ${
                  notice.level === 'expired' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                }`}
              >
                <Clock className="w-4 h-4 flex-shrink-0" />
                <span>
                  {notice.level === 'expired'
                    ? t(canBuy ? 'employer:wallet.planExpired' : 'employer:wallet.planExpiredMember')
                    : t(canBuy ? 'employer:wallet.planEndsOn' : 'employer:wallet.planEndsOnMember', { date: notice.date })}
                </span>
                {canBuy && (
                  <Link href="/employer/plans" className="underline font-medium whitespace-nowrap">
                    {t('employer:wallet.renew')}
                  </Link>
                )}
              </div>
            )
          })()}

          <div className="flex flex-wrap items-center gap-4 mt-4">
            <Link
              href="/employer/my-plans"
              className="inline-flex items-center gap-1.5 text-sm text-primary-50 hover:underline"
            >
              <ClipboardList className="w-4 h-4" />
              {t('employer:myPlans.viewLink')}
            </Link>
            <Link
              href="/employer/invoices"
              className="inline-flex items-center gap-1.5 text-sm text-primary-50 hover:underline"
            >
              <Receipt className="w-4 h-4" />
              {t('employer:wallet.invoices')}
            </Link>
          </div>
        </>
      )}
    </div>
  )
}

export default CreditWallet
