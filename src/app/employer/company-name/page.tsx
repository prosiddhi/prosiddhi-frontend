'use client'

import { Suspense, useEffect, useState, type FormEvent } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { Loader2, LogOut } from 'lucide-react'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import { FieldError, INVALID_CLS } from '@/components/form/FieldError'
import { useAuth } from '@/contexts/AuthContext'
import { employerAPI, fieldErrorsByPath } from '@/lib/api'
import { COMPANY_NAME_MAX_LENGTH } from '@/lib/businessIdentifiers'
import { NAME_TEXT_KEY, isValidNameText } from '@/lib/nameText'
import { destinationAfterAuth } from '@/lib/routes'

const INPUT_CLS =
  'w-full rounded-lg border border-[#b5b5b5] px-4 py-3 text-base text-black placeholder:text-[#9a9aa5] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-50'

/**
 * Where CompanyNameGate sends a business-employer owner who has no company name (a Google or Apple
 * business sign-up). It asks for the name only, saves it with the ordinary profile update
 * (PUT /employers/profile), and moves on. Email, address, size and GST stay in Profile.
 */
function CompanyNameContent() {
  const { t } = useTranslation()
  const router = useRouter()
  const returnUrl = useSearchParams().get('returnUrl')
  const { user, updateUser, logout } = useAuth()

  const [name, setName] = useState('')
  const [serverError, setServerError] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // Nothing to ask (a confirmed `false`, or not a business owner): leave. This is also what
  // carries the owner on after a save, once updateUser has stored the answer. No user at all
  // (logging out) is not "done": logout is already on its way to /login.
  const done = !!user && user.needsCompanyName !== true
  useEffect(() => {
    if (done) router.replace(destinationAfterAuth(user?.role, returnUrl))
  }, [done, user?.role, returnUrl, router])

  const trimmed = name.trim()
  const ruleError = !isValidNameText(name)
    ? t(NAME_TEXT_KEY, { field: t('employerRegister:companyDetails.companyName') })
    : ''
  const fieldError = ruleError || serverError

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (saving) return
    setError('')
    setServerError('')
    if (trimmed.length < 2) {
      setError(t('employerRegister:companyDetails.nameTooShort'))
      return
    }
    setSaving(true)
    try {
      await employerAPI.updateProfile({ companyName: trimmed })
      // The BE answered 2xx, so the name is saved: the flag is false from here on.
      updateUser({ needsCompanyName: false })
    } catch (err) {
      const byPath = fieldErrorsByPath(err)
      if (byPath.companyName) setServerError(byPath.companyName.join(' '))
      else setError(err instanceof Error ? err.message : t('employer:companyName.errorSave'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white p-4">
      <form
        onSubmit={onSubmit}
        noValidate
        className="w-full max-w-[480px] rounded-[10px] border border-[#dedede] bg-white px-6 py-8 shadow-xl"
      >
        <h1 className="mb-2 text-2xl font-semibold leading-tight text-black">{t('employer:companyName.title')}</h1>
        <p className="mb-6 text-base text-[#777776]">{t('employer:companyName.body')}</p>

        <label htmlFor="company-name" className="mb-2 block text-sm font-medium text-black">
          {t('employerRegister:companyDetails.companyName')} <span className="text-red-500">*</span>
        </label>
        <input
          id="company-name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setServerError('')
          }}
          maxLength={COMPANY_NAME_MAX_LENGTH}
          placeholder={t('employerRegister:companyDetails.companyNamePlaceholder')}
          disabled={saving}
          autoFocus
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={fieldError ? 'company-name-error' : undefined}
          className={fieldError ? `${INPUT_CLS} ${INVALID_CLS}` : INPUT_CLS}
        />
        <FieldError id="company-name-error" message={fieldError} />

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            disabled={saving || !!ruleError}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg bg-primary-50 px-6 py-3 text-base text-primary-100 hover:bg-primary-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-50 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {t('buttons.continue')}
          </button>
          <button
            type="button"
            // Wrapped, not passed by reference: logout() takes an optional redirect path.
            onClick={() => logout()}
            disabled={saving}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#b5b5b5] px-6 py-3 text-base text-gray-700 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-50 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" />
            {t('nav.logout')}
          </button>
        </div>
      </form>
    </main>
  )
}

export default function CompanyNamePage() {
  return (
    <ProtectedRoute requiredRole="employer">
      <Suspense fallback={null}>
        <CompanyNameContent />
      </Suspense>
    </ProtectedRoute>
  )
}
