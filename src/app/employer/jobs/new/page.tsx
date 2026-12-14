'use client'

import ProtectedRoute from '@/components/auth/ProtectedRoute'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { JobForm } from '@/components/job/JobForm'
import { OutOfCreditsUpsell } from '@/components/employer/OutOfCreditsUpsell'
import { useCredits } from '@/hooks/useCredits'
import { ApiError, employerAPI, fieldErrorsByPath, INSUFFICIENT_POST_CREDITS, teamAPI, type PostJobData } from '@/lib/api'
import { isJobAwaitingReview, isJobUnderReview } from '@/lib/applicationStatus'
import { myJobsUrl } from '@/lib/myJobsNav'
import { showToast } from '@/lib/toast'
import { categoryParam, track } from '@/lib/analytics'
import { ChevronLeft, Clock, Loader2 } from 'lucide-react'
import { EmployerHeader } from '@/components/employer/EmployerHeader'

// The BE 400 when the organisation's account is not ACTIVE (job.service createJob):
// waiting for admin approval, or suspended.
const NOT_ACTIVE_RE = /account is not active/i

function NewJobContent() {
  const { t } = useTranslation()
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  // The BE's per-field validation errors from the last failed save, shown at the fields.
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>()
  // Reactive gate: flipped if a publish attempt is refused with 402 INSUFFICIENT_POST_CREDITS
  // (covers the race where the plan ended after this page loaded).
  const [blockedNoCredits, setBlockedNoCredits] = useState(false)
  // The organisation's account status, when the logged-in user's own record IS
  // the organisation (see the effect below). A pending account reads 0 credits
  // and cannot buy a plan either, so without this it would be offered the
  // upsell. null = unknown: the form shows and the server still refuses.
  const [orgStatus, setOrgStatus] = useState<string | null>(null)
  const [blockedNotActive, setBlockedNotActive] = useState(false)

  const { wallet, loading: walletLoading, reload: reloadWallet } = useCredits()

  useEffect(() => {
    track('job_post_started', { category: 'none' })
  }, [])

  // The employer's saved company name, offered to the optional Company Name box.
  // One attempt (the ref also stops Strict Mode's second effect run from refetching),
  // and a failure just leaves the box empty. No `fullName` fallback: an individual's
  // personal name is not a company. Setting state after unmount is a no-op.
  //
  // The profile is the LOGGED-IN user's own employer record, but the job is posted
  // under the organisation. An invited teammate keeps their own record (accepting an
  // invite leaves it untouched), and it can hold a different company name. So the name
  // is offered only when that record IS the organisation's (same id as the seat's
  // employerId). Fail closed: if either call fails, or the ids differ, nothing is offered.
  const [companyNameSuggestion, setCompanyNameSuggestion] = useState<string>()
  const suggestionTriedRef = useRef(false)
  useEffect(() => {
    if (suggestionTriedRef.current) return
    suggestionTriedRef.current = true
    Promise.all([employerAPI.getProfile(), teamAPI.getEntitlements()])
      .then(([profile, entitlements]) => {
        if (profile.employer?.id !== entitlements.employerId) return
        setOrgStatus(profile.accountStatus ?? null)
        setCompanyNameSuggestion(profile.employer?.companyName?.trim() || undefined)
      })
      .catch(() => {})
  }, [])

  // Proactive gate: block the form when the wallet loaded and there is neither a running unlimited
  // plan nor an old Job Post. A plan customer's balance is 0 and they may post, so `unlimited` comes
  // first. An older backend sends no `unlimited`: that reads as "no plan", as before.
  // Fail-open if the wallet couldn't load (wallet === null) — the BE 402 is the
  // real enforcement, so we don't wrongly lock a paying employer out on a fetch
  // blip.
  const outOfCredits = blockedNoCredits || (wallet !== null && wallet.unlimited !== true && wallet.post.balance === 0)
  const notActive = blockedNotActive || (orgStatus !== null && orgStatus !== 'ACTIVE')

  const handleSubmit = async (data: PostJobData) => {
    setSubmitting(true)
    setError('')
    setFieldErrors(undefined)
    try {
      const job = await employerAPI.postJob(data)
      track('job_post_done', { category: categoryParam(data.category) })
      // Pre-moderation: a new post is offline until an admin approves it. Say so,
      // or the employer wonders why it is not live. My Jobs keeps the row's
      // "Under Review" pill after this toast is gone. It lands on the Pending Review
      // tab: the default Active tab only lists live posts, so the new one would not be
      // there.
      if (isJobAwaitingReview(job)) showToast(t('employer:jobs.noticePosted'), 'info')
      router.push(myJobsUrl(isJobUnderReview(job) ? 'pending' : 'active'))
    } catch (err) {
      const message = err instanceof Error ? err.message : t('employer:jobNew.publishFailed')
      if (err instanceof Error && NOT_ACTIVE_RE.test(err.message)) {
        setBlockedNotActive(true) // swap the form for the not-active notice
      } else if (err instanceof ApiError && err.code === INSUFFICIENT_POST_CREDITS) {
        setBlockedNoCredits(true) // swap the form for the "you need a plan" card
        // The wallet in hand is the pre-publish snapshot; re-read it so the card
        // (and the role it shows) match what the server has just decided.
        void reloadWallet()
      } else {
        setError(message)
        setFieldErrors(fieldErrorsByPath(err))
      }
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f7fbfd] flex flex-col">
      <EmployerHeader />

      <main className="flex-1 py-8 sm:py-10 lg:py-12">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-[120px]">
          <Link href="/employer/jobs" className="inline-flex items-center gap-2 text-black hover:text-primary-50 transition-colors mb-6">
            <ChevronLeft className="w-5 h-5" />
            <span>{t('employer:jobNew.backToMyJobs')}</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-black mb-6 sm:mb-8">{t('employer:jobNew.title')}</h1>
          {notActive ? (
            <div role="status" className="max-w-2xl bg-white border border-[#dddddd] rounded-[10px] p-5 sm:p-6 flex items-start gap-3">
              <Clock className="w-5 h-5 text-secondary-70 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-black">{t('employer:jobNew.notActiveTitle')}</p>
                {/* Only a business is ever PENDING_DOCUMENTS: its review has not started, so
                    "awaiting approval" would hide the step that is actually blocking it. */}
                <p className="text-sm text-[#717182] mt-1">
                  {t(orgStatus === 'PENDING_DOCUMENTS' ? 'employer:jobNew.notActiveDocsBody' : 'employer:jobNew.notActiveBody')}
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-4 text-sm font-medium">
                  {orgStatus === 'PENDING_DOCUMENTS' && (
                    <Link href="/employer/profile" className="text-primary-50 hover:text-primary-60 transition-colors">
                      {t('employerRegister:underReview.uploadDocs')}
                    </Link>
                  )}
                  <Link href="/employer" className="text-primary-50 hover:text-primary-60 transition-colors">
                    {t('employer:jobNew.backToDashboard')}
                  </Link>
                </div>
              </div>
            </div>
          ) : walletLoading ? (
            <div className="flex items-center gap-2 py-10 text-[#717182]">
              <Loader2 className="w-5 h-5 animate-spin text-primary-50" />
              <span className="text-sm">{t('employer:jobNew.checkingCredits')}</span>
            </div>
          ) : outOfCredits ? (
            <OutOfCreditsUpsell wallet={wallet} />
          ) : (
            <JobForm submitLabel={t('employer:jobNew.submitLabel')} submitting={submitting} error={error} serverFieldErrors={fieldErrors} companyNameSuggestion={companyNameSuggestion} onSubmit={handleSubmit} />
          )}
        </div>
      </main>
    </div>
  )
}

export default function NewJobPage() {
  return (
    <ProtectedRoute requiredRole="employer">
      <NewJobContent />
    </ProtectedRoute>
  )
}
