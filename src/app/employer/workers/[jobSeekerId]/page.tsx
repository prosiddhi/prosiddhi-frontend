'use client'

// Candidate profile + explicit unlock (Phase 2, EPIC B). Shows the snippet when
// locked; an explicit confirm unlocks (POST /candidates/:id/unlock) and reveals
// contact. Idempotent server-side, so re-viewing an already-unlocked candidate is free.
//
// Since the monthly plans (2026-12) a running plan unlocks free, up to a daily limit for
// the whole company. Old Candidate Unlocks still work when there is no plan, or when the
// day's limit is used up. Two ways to be refused, each with its own card:
//   • 402 INSUFFICIENT_DOWNLOAD_CREDITS — no plan and no old unlocks → "you need a plan"
//   • 429 DAILY_UNLOCK_LIMIT_REACHED — a plan, today's limit used, no old unlocks
// Both are matched on the `code`, never the English message.

import ProtectedRoute from '@/components/auth/ProtectedRoute'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { ReportBlockActions } from '@/components/safety/ReportBlockActions'
import { PreferredCities } from '@/components/employer/PreferredCities'
import { useCredits } from '@/hooks/useCredits'
import {
  ApiError,
  candidateAPI,
  DAILY_UNLOCK_LIMIT_REACHED,
  INSUFFICIENT_DOWNLOAD_CREDITS,
  type CandidateProfile,
  type Wallet,
} from '@/lib/api'
import { formatMonthYear } from '@/lib/jobFormat'
import { CandidateAvatar } from '@/components/employer/CandidateAvatar'
import { ActivelyLookingBadge } from '@/components/employer/ActivelyLookingBadge'
import {
  ChevronLeft,
  Briefcase,
  Mail,
  Phone,
  Lock,
  Unlock,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react'
import { EmployerHeader } from '@/components/employer/EmployerHeader'
import { PAGE_BOX } from '@/lib/layout'
import { track } from '@/lib/analytics'

// An unlimited plan is running and today's unlock limit is not used up yet.
function planUnlockAvailable(w: Wallet | null): boolean {
  if (w?.unlimited !== true) return false
  return w.dailyUnlockLimit == null || (w.unlocksUsedToday ?? 0) < w.dailyUnlockLimit
}

// A KNOWN wallet that cannot unlock: no plan unlock left and no old Candidate Unlock. With no wallet
// (loading, or it failed) this is false and the server decides.
function cannotUnlock(w: Wallet | null): boolean {
  return w !== null && !planUnlockAvailable(w) && w.download.balance === 0
}

function CandidateContent() {
  const { t } = useTranslation()
  const params = useParams<{ jobSeekerId: string }>()
  const router = useRouter()
  const jobSeekerId = params.jobSeekerId

  const [profile, setProfile] = useState<CandidateProfile | null>(null)
  const [unlocked, setUnlocked] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [unlocking, setUnlocking] = useState(false)
  const [unlockError, setUnlockError] = useState('')
  // Why an unlock was refused: 'plan' = no plan and no old unlocks, 'limit' = today's plan limit is used up.
  const [refusal, setRefusal] = useState<'plan' | 'limit' | null>(null)

  const { wallet, reload: reloadWallet } = useCredits()
  // Computed once for the screen: a plan unlock is available, and the buyer is a known MEMBER
  // (only an owner can buy; with no wallet at all the role is unknown and the link stays).
  const onPlanUnlock = planUnlockAvailable(wallet)
  const isMember = !!wallet && wallet.role !== 'OWNER'

  // The cached zero a click started a reload from. useCredits only calls setWallet
  // on a successful fetch, so a different wallet object means that reload finished OK;
  // the same object means it is still in flight or failed. Set only by the zero click,
  // never by the 402 path, so a server "no" is not bounced back to the confirm.
  const staleWallet = useRef<Wallet | null>(null)

  useEffect(() => {
    if (!refusal) staleWallet.current = null
    if (!staleWallet.current || wallet === staleWallet.current) return
    staleWallet.current = null
    if (wallet && !cannotUnlock(wallet)) {
      setRefusal(null)
      setConfirmOpen(true)
    }
  }, [refusal, wallet])

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    candidateAPI
      .getCandidate(jobSeekerId)
      .then((res) => {
        if (!active) return
        setProfile(res.profile)
        setUnlocked(res.unlocked)
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : t('employer:candidate.loadFailed'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [jobSeekerId, t])

  // A wallet that knows there is nothing to unlock with skips the confirm and the call. While the
  // wallet is loading or failed to load it is null, so we let the server decide (402 / 429 below).
  const handleUnlockClick = () => {
    setUnlockError('')
    if (wallet && cannotUnlock(wallet)) {
      setRefusal(wallet.unlimited === true ? 'limit' : 'plan')
      staleWallet.current = wallet
      reloadWallet() // the numbers may be stale; the effect above swaps dialogs if they were
      return
    }
    setConfirmOpen(true)
  }

  const handleUnlock = async () => {
    setUnlocking(true)
    setUnlockError('')
    try {
      const res = await candidateAPI.unlockCandidate(jobSeekerId)
      setProfile(res.profile)
      setUnlocked(true)
      track('candidate_unlocked', {})
      setConfirmOpen(false)
      reloadWallet() // balance changed
    } catch (err) {
      const message = err instanceof Error ? err.message : t('employer:candidate.unlockFailed')
      // The stable `code`, not the message — MONETIZATION.md §5.1. Matching the
      // English message broke the moment the backend reworded it.
      if (err instanceof ApiError && (err.code === INSUFFICIENT_DOWNLOAD_CREDITS || err.code === DAILY_UNLOCK_LIMIT_REACHED)) {
        setConfirmOpen(false)
        setRefusal(err.code === DAILY_UNLOCK_LIMIT_REACHED ? 'limit' : 'plan')
        reloadWallet() // the shown numbers were stale — the server says no
      } else {
        setUnlockError(message)
      }
    } finally {
      setUnlocking(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f7fbfd] flex flex-col">
      <EmployerHeader />

      <main className="flex-1 py-8 sm:py-10">
        {/* Same box as EmployerHeader, so the body lines up with the logo and the account menu. */}
        <div className={PAGE_BOX}>
          <Link href="/employer/workers" className="inline-flex items-center gap-2 text-black hover:text-primary-50 transition-colors mb-6">
            <ChevronLeft className="w-5 h-5" />
            <span>{t('employer:candidate.back')}</span>
          </Link>

          {loading && (
            <div className="flex flex-col items-center justify-center py-20 text-[#717182]">
              <Loader2 className="w-10 h-10 animate-spin mb-4 text-primary-50" />
              <p>{t('employer:candidate.loading')}</p>
            </div>
          )}

          {!loading && error && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <AlertCircle className="w-10 h-10 text-red-500 mb-4" />
              <p className="text-red-600 max-w-md">{error}</p>
            </div>
          )}

          {!loading && !error && profile && (
            <div className="space-y-5">
              {/* Header card */}
              <div className="bg-white border border-[#dddddd] rounded-[12px] p-6">
                <div className="flex items-start gap-4">
                  <CandidateAvatar photo={profile.profilePhoto} name={profile.fullName} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-2xl font-bold text-black">{profile.fullName}</h1>
                      {unlocked && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-xs font-medium">
                          <Unlock className="w-3 h-3" /> {t('employer:candidate.unlockedBadge')}
                        </span>
                      )}
                      <ActivelyLookingBadge active={profile.isActivelyLooking} />
                    </div>
                    {profile.preferredJobTitle && <p className="text-[#717182]">{profile.preferredJobTitle}</p>}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-sm text-[#717182]">
                      <PreferredCities cities={profile.preferredCities} iconClassName="w-4 h-4" />
                      {profile.preferredSector && (
                        <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" /> {profile.preferredSector}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact — unlocked shows it; locked shows the unlock CTA */}
              <div className="bg-white border border-[#dddddd] rounded-[12px] p-6">
                <h2 className="text-lg font-semibold text-black mb-4">{t('employer:candidate.contact')}</h2>
                {unlocked ? (
                  <div className="space-y-2 text-sm">
                    {profile.available === false && (
                      <p className="text-[#717182]">{t('employer:candidate.unavailableNote')}</p>
                    )}
                    {profile.email && (
                      <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-[#236987]" /> <a href={`mailto:${profile.email}`} className="text-primary-50 hover:underline">{profile.email}</a></p>
                    )}
                    {profile.phoneNumber && (
                      <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-[#236987]" /> <a href={`tel:${profile.phoneNumber}`} className="text-primary-50 hover:underline">{profile.phoneNumber}</a></p>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex items-center gap-2 text-[#717182] text-sm flex-1">
                      <Lock className="w-4 h-4" />
                      <span>{t('employer:candidate.lockedNote')}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleUnlockClick}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-primary-50 text-primary-100 rounded-lg hover:bg-primary-60 transition-colors text-sm font-medium whitespace-nowrap"
                    >
                      <Unlock className="w-4 h-4" /> {t(onPlanUnlock ? 'employer:candidate.unlockCtaPlan' : 'employer:candidate.unlockCta')}
                    </button>
                  </div>
                )}
              </div>

              {/* About */}
              {profile.bio && (
                <div className="bg-white border border-[#dddddd] rounded-[12px] p-6">
                  <h2 className="text-lg font-semibold text-black mb-2">{t('employer:candidate.about')}</h2>
                  <p className="text-sm text-[#444] whitespace-pre-line">{profile.bio}</p>
                </div>
              )}

              {/* Skills */}
              {profile.skills?.length > 0 && (
                <div className="bg-white border border-[#dddddd] rounded-[12px] p-6">
                  <h2 className="text-lg font-semibold text-black mb-3">{t('employer:candidate.skills')}</h2>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map((s) => (
                      <span key={s.skill?.id ?? s.skill?.name} className="bg-[#e3f5ff] text-[#236987] px-3 py-1 rounded-full text-sm">
                        {s.skill?.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Experience */}
              {profile.workExperience?.length > 0 && (
                <div className="bg-white border border-[#dddddd] rounded-[12px] p-6">
                  <h2 className="text-lg font-semibold text-black mb-3">{t('employer:candidate.experience')}</h2>
                  <div className="space-y-4">
                    {profile.workExperience.map((w, i) => (
                      <div key={`${w.position}-${i}`} className="border-l-2 border-[#e3f5ff] pl-4">
                        <p className="font-medium text-black">{w.position}</p>
                        {w.companyName && <p className="text-sm text-[#717182]">{w.companyName}</p>}
                        <p className="text-xs text-[#717182]">
                          {formatMonthYear(w.startDate)} – {w.currentlyWorking ? t('employer:candidate.present') : formatMonthYear(w.endDate)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Report or block this candidate (R1-10), quiet and last. A block
                  returns to the candidate list; the candidate is gone from it and
                  from search, and is never told. */}
              <ReportBlockActions
                className="px-1"
                targetType="JOB_SEEKER"
                targetId={profile.id}
                targetName={profile.fullName}
                onBlocked={() => router.push('/employer/workers')}
              />
            </div>
          )}
        </div>
      </main>

      {/* Explicit unlock confirm */}
      {confirmOpen && profile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" onClick={unlocking ? undefined : () => setConfirmOpen(false)}>
          <div className="bg-white rounded-[16px] w-full max-w-sm p-6 relative" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setConfirmOpen(false)} disabled={unlocking} aria-label={t('employer:candidate.confirmCancel')} className="absolute right-4 top-4 text-gray-400 hover:text-black disabled:opacity-40">
              <X className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-full bg-[#e3f5ff] flex items-center justify-center mb-4 text-[#236987]">
              <Unlock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold mb-2">{t('employer:candidate.confirmTitle')}</h3>
            <p className="text-sm text-[#717182] mb-1">
              {t(onPlanUnlock ? 'employer:candidate.confirmBodyPlan' : 'employer:candidate.confirmBody', { name: profile.fullName })}
            </p>
            {/* On a plan: today's count. Otherwise: the old Candidate Unlocks left. */}
            {onPlanUnlock && wallet?.dailyUnlockLimit != null && (
              <p className="text-xs text-[#717182] mb-4">
                {t('employer:candidate.confirmUsedToday', { used: wallet.unlocksUsedToday ?? 0, limit: wallet.dailyUnlockLimit })}
              </p>
            )}
            {!onPlanUnlock && wallet && (
              <p className="text-xs text-[#717182] mb-4">{t('employer:candidate.confirmBalance', { count: wallet.download.balance })}</p>
            )}
            {unlockError && (
              <div className="flex items-start gap-2 text-red-600 text-sm mb-3">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /><span>{unlockError}</span>
              </div>
            )}
            <div className="flex gap-3 mt-4">
              <button type="button" onClick={() => setConfirmOpen(false)} disabled={unlocking} className="flex-1 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50">
                {t('employer:candidate.confirmCancel')}
              </button>
              <button type="button" onClick={handleUnlock} disabled={unlocking} className="flex-1 py-2.5 bg-primary-50 text-primary-100 rounded-lg text-sm font-medium hover:bg-primary-60 disabled:opacity-60 flex items-center justify-center gap-2">
                {unlocking ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                {t('employer:candidate.confirmUnlock')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* An unlock was refused. 'limit': a plan is running and today's limit is used up — nothing to
          buy, it resets at midnight. 'plan': no plan and no old unlocks — the owner is sent to the
          plans, a member is told to ask the owner. */}
      {refusal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" onClick={() => setRefusal(null)}>
          <div role="dialog" aria-modal="true" aria-labelledby="no-unlocks-title" className="bg-white rounded-[16px] w-full max-w-sm p-6 relative" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setRefusal(null)} aria-label={t('buttons.close')} className="absolute right-4 top-4 text-gray-400 hover:text-black">
              <X className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 rounded-full bg-[#e3f5ff] flex items-center justify-center mb-4 text-[#236987]">
              <Lock className="w-6 h-6" />
            </div>
            <h3 id="no-unlocks-title" className="text-lg font-semibold mb-2">
              {t(refusal === 'limit' ? 'employer:candidate.limitTitle' : 'employer:candidate.needPlanTitle')}
            </h3>
            <p className="text-sm text-[#717182]">
              {refusal === 'limit'
                ? wallet?.dailyUnlockLimit != null
                  ? t('employer:candidate.limitBody', { limit: wallet.dailyUnlockLimit })
                  : t('employer:candidate.limitBodyNoNumber')
                : t(isMember ? 'employer:candidate.needPlanBodyMember' : 'employer:candidate.needPlanBody')}
            </p>
            <div className="flex flex-col gap-2 mt-5">
              {refusal === 'plan' && !isMember && (
                <Link href="/employer/plans" className="w-full py-2.5 bg-primary-50 text-primary-100 rounded-lg text-sm font-medium hover:bg-primary-60 transition-colors text-center">
                  {t('employer:postGate.viewPlans')}
                </Link>
              )}
              <button type="button" onClick={() => setRefusal(null)} className="w-full py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">
                {t('buttons.close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function CandidateProfilePage() {
  return (
    <ProtectedRoute requiredRole="employer">
      <CandidateContent />
    </ProtectedRoute>
  )
}
