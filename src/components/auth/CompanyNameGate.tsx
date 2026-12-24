'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { isFocusedEmployerRoute } from '@/lib/employerNav'
import { COMPANY_NAME_ROUTE } from '@/lib/routes'

/**
 * Sends a business-employer owner with no company name (`needsCompanyName`: a Google or Apple
 * business sign-up) to the company-name page, with the page they wanted as `returnUrl`.
 * Mounted once, in the employer layout.
 *
 * Why the layout and not AuthProvider (where JobPreferencesGate sits): every page an employer
 * works in is under /employer. The pages outside it that an employer can open are shared or
 * public on purpose: /settings (sign out, delete account), /job-details (a public job page), the
 * employer FAQ and guides, and the legal pages. They have to stay open to someone who has not
 * given a name, the same way JobPreferencesGate leaves them open. /messages and the other seeker
 * pages bounce an employer already. Check this again if an employer work page is ever added
 * outside /employer.
 *
 * The BE does not enforce the name, so this is the only thing that asks for it. It waits for the
 * phone step (a Google sign-up still PENDING_OTP_VERIFICATION is on /login finishing it), and it
 * leaves the public landing page, the sign-up steps and the invite screen alone. It never reads
 * an unknown flag as "yes": only a stored `true` redirects.
 */
export function CompanyNameGate() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, token, isLoading } = useAuth()

  const mustAsk =
    !isLoading &&
    !!token &&
    user?.role === 'EMPLOYER_BUSINESS' &&
    user.needsCompanyName === true &&
    user.accountStatus !== 'PENDING_OTP_VERIFICATION' &&
    !user.mustChangePassword &&
    !isFocusedEmployerRoute(pathname)

  useEffect(() => {
    if (!mustAsk) return
    const returnUrl = pathname + window.location.search
    router.replace(`${COMPANY_NAME_ROUTE}?returnUrl=${encodeURIComponent(returnUrl)}`)
  }, [mustAsk, pathname, router])

  return null
}
