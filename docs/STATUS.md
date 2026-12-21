# ProSiddhi — Status

**Updated 2026-12-17.** This is the one page that says where the project stands.
Where it and Jira disagree, check both and fix the wrong one the same day.
Day-to-day items live in the tracker: `../../PROSIDDHI-TRACKER.md`.

**17 Dec — new pricing (three monthly plans): merged to staging, not on production yet.** Portal tasks P-1…P-8 and P-10 are done and merged from `feat/pricing-monthly-plans` (10 commits). They need the backend (B-1…B-10) and go to production the same day as it. Not yet tested against the new backend fields or in a browser — test on staging first. ⚠️ Old backend + this portal = the top-up and trial routes stop working. See [MONETIZATION.md](MONETIZATION.md) §0.
- **Still open:** retake 5 help screenshots (08, 09, 13b, 14b, 20) · native-reader check of the 9 non-English translations (Odia, Telugu, Bengali use the loanword "user").
- **P-9 (legal text):** draft is written (`docs/tasks/legal-text-pricing-2026-12-14-DRAFT.md`) but **not sent yet**. Bharath to send it to Nazir, Nazir to pass it to the lawyer. It is not in the app until the lawyer approves.
- **Left for later:** hardcoded "Professional 3 / Enterprise 7" in `team.inviteFull` · a shared `planAccess` helper · "next month starts" uses the browser clock.

**What changed since 17 Oct:**
- **22 Oct — launched.** Staging and production moved to **Google Cloud**, and the
  website went live.
- **3 Nov — the Android app is live on Google Play** (India, `1.0.0 (3)`). Managed
  publishing is on (9 Nov).
- **11 Nov** — all 5 findings of pen-test Report 01 fixed and live; the sign-in token no
  longer sits in browser storage.
- **19–20 Nov — report / block / suspend (R1-10) merged** on the backend (19 Nov), the
  admin console and the website (20 Nov). It is on staging; production after the testing
  team signs off.
- **19 Nov — the iPhone launch (26 Nov) has both Google sign-in and Sign in with Apple.**

**Next: the iPhone app on 26 Nov.**

The full history up to 4 Oct is in
[`_archive/STATUS-history-to-2026-10-04.md`](_archive/STATUS-history-to-2026-10-04.md).
Keep this page short.

---

## 1. In one paragraph

**The product is live.** The website launched on 22 Oct on Google Cloud. The Android app
has been on Google Play (India) since 3 Nov. The next goal is **the iPhone app on
26 Nov**. Apple expects report and block in apps where people contact each other, so
report / block / suspend (R1-10) comes first: it is built on the backend, the admin
console and the website, and is on staging; the app screens are on the mobile devs'
branches. The iPhone app itself is set up on the Mac and waits on Apple's approval of our
developer account, the Firebase and Google set-up for iPhone, and two backend tasks:
Sign in with Apple (B-7) and a sign-in for Apple's reviewer (B-9).

## 2. Dates

| Date | What |
|---|---|
| 22 Oct | ✅ **Release 1 launch** — website live on Google Cloud |
| 3 Nov | ✅ Android app live on Google Play (India) |
| **26 Nov** | **iPhone app** (target) — with Google sign-in and Sign in with Apple |
| Jan 2027 | Release 2 |
| Mar 2027 | Release 3 |

The Apple developer account has been in Apple's review since 11 Nov. Nothing on Apple's
side (app record, notification key, TestFlight, App Store page, submission) can start
before it is approved.

## 3. Where each part stands

### Production today
Live on HTTPS: `https://prosiddhi.com`, `https://api.prosiddhi.com`,
`https://admin.prosiddhi.com` — on **Google Cloud** since 22 Oct. Staging:
`api-stg.prosiddhi.com` / `app-stg.prosiddhi.com`. Report / block is on staging and not
yet on production (`/api/v1/blocks` answers 401 on staging, 404 on production — checked
23 Nov). The API reports `environment: development` — deliberate, see
`deploy-checklist.md`.

### Hosting — Google Cloud (Nayan, Noor)
- **Cutover done 22 Oct:** staging and production both run on Google Cloud, region
  **asia-south1 (Mumbai)**. Production project `prosiddhi-prod-510106`; outgoing IP
  **`34.180.50.254`** (the one MSG91 must allow).
- **Built:** Cloud Run (api, web, admin, migrate), Cloud SQL (Postgres), Redis, Cloud
  Storage, Artifact Registry, Secret Manager, external HTTPS load balancer. TLS 1.0 and
  1.1 switched off (11 Nov).
- **Deploys:** `npm run db:migrate` — never `prisma db push`. Report / block adds
  2 migrations.
- **Open (tracker):** switch on the nightly clean-up jobs, `RUN_SCHEDULER` (R1-2) ·
  remove `ALLOW_WEAK_PAYMENT_SECRETS` (R1-22) · check real client addresses behind the
  load balancer (R1-23) · write the setup as code (R2-16).
- Log, backup and bucket settings:
  [`compliance/devops-retention-settings.md`](compliance/devops-retention-settings.md).
  `DEPLOY.md` still describes the old single server.

### Backend — Asrar, Prabhjot
- **Done:** R1-BE-01 … 06, 08 … 12 — incl. **R1-BE-09 hardening** and **R1-BE-12
  mandatory OTP** (PJP-281). Also in R1: state/city system, `CHAT_ENABLED` and
  `EMPLOYER_CONTACT_VISIBLE` switches (both off), legal work (consent records, employer
  data allow-list, trimmed payment data, **Download my data** `GET /me/export`).
- **Report / block / suspend (R1-10), tasks B-1 … B-6 — merged 19 Nov** (PR #29,
  `f5bb5ae`). The task doc `docs/tasks/backend-2026-11-17-report-block.md` (`bc1968e`)
  holds decisions D-1 … D-18. Deploy needs `npm run db:migrate` (2 new migrations). On
  staging; production after the testing team signs off.
- **Still open (Asrar):** tests for B-2 … B-5 · **B-9** reviewer sign-in · **B-7** Sign in
  with Apple (both needed before the App Store submission) · the 19 Nov decisions
  D-14 … D-17. B-8 waits on Google sign-in running on the iPhone.
- **Moved to Release 2:** R1-BE-07 queue.

### Website (portal) — Bharath, Prabhjot
- **Done:** R1-POR-01, 03, 04, **05 mandatory OTP** (PJP-282) · city pickers (job,
  profile, candidate filters) · resend timers and server-driven OTP timers · "actively
  looking" toggle and badge · chat and recruiter contact hidden behind
  `NEXT_PUBLIC_CHAT_ENABLED` / `NEXT_PUBLIC_EMPLOYER_CONTACT_VISIBLE` (both off).
- **Report / block (R1-10), W-1 … W-5 — merged 20 Nov** (PR #99, Prabhjot; follow-ups
  PR #100, Bharath): "Report a person" dialog · a seeker can report or block an employer
  from the job page · an employer can report or block a candidate · "Blocked users" in
  Settings, with Unblock. Goes to production with the backend.
- **Legal pages (live):** `/about`, `/contact` (with Grievance Officer), `/refund-policy`,
  `/delivery-policy`, `/privacy`, `/terms`, `/help`, `/delete-account`, footer on every
  page incl. the employer dashboard. Privacy Policy and Terms version **2026-10-17**
  (10 languages) and **Download my data** in Settings.
- **11 Nov (on production):** sign-in kept in memory, not browser storage · nonce CSP ·
  name-field checks (PR #95) · new home page with a "Get the app" band.
- **R1-POR-02** (PJP-216) was still *In Progress* in Jira on 17 Oct — the legal work
  covers it; Bharath to check the rest and close it.

### Admin console — Prabhjot
- **Done:** R1-ADM-01 (PJP-204) and R1-ADM-02 (PJP-219) · deleted accounts: read-only
  view + Restore · Add User with phone code and resend cooldown.
- **Report / suspend (R1-10), AD-1 … AD-3 — merged 20 Nov** (admin PR #17): a
  reported-users queue on the Reports page · **suspend and unsuspend** accounts, with a
  Suspended banner and tabs. Goes to production with the backend.
- **11 Nov:** sign-in kept in memory; CSP always enforced.

### Android app — Sailaja, Krishna
- **Live on Google Play (India) since 3 Nov** — `1.0.0 (3)`. Managed publishing is on
  (9 Nov): an approved update waits for our click.
- **Done in Nov:** real-phone test of the Play build · upload keystore backed up · Google
  sign-in and push confirmed in the Play build.
- **Built for R1:** mandatory OTP · OTP resend/retry/tries-left (MOB-10, 11, 13) · cities
  by id everywhere · chat follows the server switch · terms acceptance at sign-up and
  re-accept screen · Help/Contact/About open prosiddhi.com · push (FCM).
- **Report / block (R1-10), M-1 … M-5, and M-7** (send `companyName` when posting a job)
  — handed to the devs on 19 Nov. Their branches `feat/report-block` and
  `feat/m7-company-name` were reviewed on 23 Nov: fixes asked, no PR yet.
- **Known:** `test/chat_disabled_test.dart` failed on main on 17 Oct; the test changed on
  21 Oct (`16ce693b`) and has not been re-run here.
- **Not in R1:** invoices on mobile, Download my data in the app.

### iPhone app — Nazir (Mac), mobile devs, Asrar — target 26 Nov
- **Decided:** app ID `com.prosiddhi.app` (same as Android), iPhone only (17 Nov) ·
  **both Google sign-in and Sign in with Apple at launch** (19 Nov).
- **Done on the Mac and pushed (17–19 Nov):** bundle ID, iPhone only · camera and photo
  permission texts in 10 languages · "Update the app" opens the App Store · clear
  messages when the camera or a file pick fails · portrait only · export compliance
  answered.
- **Waiting on:** Apple's approval of the developer account (enrolment `6ZJ3X73Z88`,
  In Review since 11 Nov) · the iPhone app in Firebase (Nazir) · the iPhone OAuth client
  in Google Cloud (Nazir) · backend B-7 and B-9 (Asrar) · the devs' Android test of the
  shared changes · a test iPhone.
- Full state: `../../prosiddhi-mobile-app/docs/IOS-WORK-BOARD.md`.

### Legal and privacy — Nazir (done in code 16–17 Oct)
- Plan and decisions: [`compliance/legal-compliance-plan-2026-10-16.md`](compliance/legal-compliance-plan-2026-10-16.md).
- **Grievance Officer: Rambabu Gorantla**, `grievance@prosiddhi.com`.
- Employers now get only what hiring needs: never date of birth, gender, GPS, or ID /
  address-proof documents.
- Runbooks: [breach response](compliance/breach-response-runbook.md) (CERT-In within
  6 hours) · [complaints](compliance/grievance-procedure.md) (24 h / 7 days / 36 h) ·
  [provider contracts](compliance/service-provider-contracts.md) ·
  [DevOps settings](compliance/devops-retention-settings.md).
- **Left (business):** create the `grievance@prosiddhi.com` mailbox (tracker R1-1) ·
  lawyer review of Privacy, Terms, Refund (R1-9) · send our point of contact to CERT-In
  and accept the providers' data processing terms (#25).

### Testing — Nazeeb, Farhana
- **Done:** full regression on web and mobile; email codes; Android 9–17 (Sauce Labs) ·
  every payment method with real money (Nov) · the Play build on real phones (Nov).
- **Now:** report / block / suspend on staging — sign-off before it goes to production.
- **Left:** retest the defect register (QA-09, tracker R1-24) · test every screen on a
  real iPhone (tracker I16).

## 4. Outside approvals

| What | Status |
|---|---|
| **DLT (SMS)** | ✅ Done — header AZKASH, 3 templates, PE-TM chain to MSG91. |
| **D-U-N-S** | ✅ 766393348 (14 Oct). |
| **Google Play Console** | ✅ Organisation account verified 15 Oct (owner biz-ops@azkashine.com). App **live 3 Nov** (India); managed publishing on (9 Nov). |
| **Razorpay KYC** | ✅ Done (Nazir, 17 Oct). Live payments tested with real money (Nov). Payouts to the company's ICICI account — to do (tracker #9). |
| **Apple Developer Program** | ⏳ Organisation enrolment submitted 11 Nov — **In Review** (`6ZJ3X73Z88`). Blocks every Apple-side iPhone step. |
| **Meta (WhatsApp)** | Not confirmed. Not needed to launch (tracker N39). |
| **Company Google account for Firebase** | Push works in the Play build (Nov). Moving the project under a company account — *to confirm*. |

## 5. What is blocked on what

- **Apple's approval of the developer account** → app record, notification key,
  TestFlight, App Store page → **submission** → iPhone launch (26 Nov).
- **Backend B-7 and B-9** (Asrar) → Sign in with Apple in the app (M-6) and a sign-in
  for Apple's reviewer → submission.
- **iPhone app in Firebase + iPhone OAuth client** (Nazir) → notifications, analytics
  and Google sign-in on the iPhone.
- **App report / block (M-1 … M-5)** → review fixes, then PRs → in the Android and
  iPhone apps.
- **Testing team sign-off on staging** → report / block / suspend on production.
- **`grievance@prosiddhi.com` mailbox** → the address on every legal page works.
- **Lawyer review** → policies final (they are live now).

## 6. Security

- **Confirm** `EXPOSE_OTP_IN_RESPONSE=false` on the Google Cloud production.
- **Done:** R1-BE-09 hardening · admin sign-in safety (R1-ADM-01) · CORS · sign-in tests ·
  employer data allow-list · payment data trimmed · breach runbook · **pen-test
  Report 01: all 5 findings fixed and live (11 Nov)**, incl. TLS 1.0/1.1 off and a nonce
  CSP · **sign-in token kept in memory, renewed from a secure cookie** (website + admin,
  11 Nov).
- **Open:** testers re-test Report 01, and the next reports (tracker R1-20) · backend
  package updates (R1-21, in progress) · staff two-step sign-in (MFA, R2-1) · profile
  photos are in a public bucket (disclosed in the policy; private in R2-18, in progress).

## 7. Moved out of Release 1

- The queue and worker (R1-BE-07) — email-only at launch.
- Mobile "Near me" — hidden.
- Admin extras: content-scan button, approve-a-rejected-post, audit-list sync, queue due
  times, Release phone.
- Anything called "Agent Siddhi".
- **Chat / Messages** — hidden everywhere (`CHAT_ENABLED` off; the portal flag is baked in
  at build time). The code is kept.
- **Recruiter contact on job pages** — hidden (`EMPLOYER_CONTACT_VISIBLE` off).
- Private profile photos (R2-18, in progress).

## 8. Open decisions for Nazir

Open decisions live in the tracker. The main ones on 10 Nov:
1. The six security and product decisions in **R1-25** — incl. whether admin **Delete
   job post** is for SUPER_ADMIN only.
2. **"Sign in" or "Log in", "OTP" or "code"** (R1-12) — the text fixes wait on it.

## 9. Bugs not covered by a ticket

The defect register is [`qa/defect-log.csv`](qa/defect-log.csv) — 35 rows; R1-QA-09
retests them. Small known items (detail in the archived history, §4): registration
errors without a `code` (bug 18); one message for three causes (bug 19); dashboard job
list lacks `moderationStatus` (bug 44); accept-invite checks the old email after a change
(bug 31); Google sign-up doesn't record WhatsApp consent (bug 56); job-feed heading back
(TD-15); ledger shares a rate limit with unlocks (37c).

## 10. Locked decisions — don't reopen without Nazir

- **19 Nov:** the iPhone launch has **both Google sign-in and Sign in with Apple** (D-18)
  · report / block decisions D-12 … D-18 — backend
  `docs/tasks/backend-2026-11-17-report-block.md`.
- **17 Nov:** iPhone app ID `com.prosiddhi.app` (same as Android) · iPhone only, no iPad ·
  report / block decisions D-1 … D-11 final.
- **18 Oct:** staging is kept (replaces "QA on production" of 15 Oct).
- **15 Oct:** hosting on **Google Cloud** (replaces 14 Oct Vodafone) · same domain names
  · everything reachable from anywhere.
- **16 Oct (legal):** Grievance Officer Rambabu Gorantla · employers see an allow-list only
  · refunds per `/refund-policy` (non-refundable once active, three carve-outs, back to the
  original method) · overseas jobs not allowed · 30-day erase + 180-day locked record ·
  chat hidden for launch. Full list: compliance plan §4.
- **13 Oct:** phone OTP **mandatory** at sign-up (replaces **D-1**) · Add User always
  verifies the phone · login stays password-based · Release phone dropped.
- **D1** Audio removed. **D2** Purchasing web-only; the app sells nothing. **D3** We own
  the backend; coordinate with Asrar. **D5** Mobile is Flutter. **D6** Web and mobile
  registration screens differ on purpose.
- **21 Sep (D-2 … D-19):** see `../../_jira-merge/phase0a-verified-2026-09-21.md` §9.
- **Permanently out of scope:** Aadhaar, escrow, WebSockets for chat, voice
  transcription. `.ics` interview invites ARE in scope (2026-07-16).

## 11. Team

Shaik (owner) · **Nazir** (frontend lead + acting PM; all decisions go to him) · Asrar
(backend) · Prabhjot Singh (backend, admin console, website report / block) · Bharath
Kumar (website) · Sailaja, Krishna (mobile) · Nayan, Noor (DevOps) · Nazeeb (QA lead),
Farhana (QA) · **Rambabu Gorantla (Grievance Officer)** · Raja Gopal (DLT / D-U-N-S
signatory) · Satya (security testing — role to confirm).

## 12. Other documents

The tracker: `../../PROSIDDHI-TRACKER.md` — day-to-day items ·
[PRODUCT.md](PRODUCT.md) — what we build and the scope rules ·
[MONETIZATION.md](MONETIZATION.md) — pricing and billing ·
[compliance/](compliance/) — legal plan and runbooks ·
[DEPLOY.md](DEPLOY.md), [deploy-checklist.md](deploy-checklist.md),
[go-live-config.md](go-live-config.md) — deploying *(still describe the old single
server — update for Google Cloud)* ·
[messaging-registration-runbook.md](messaging-registration-runbook.md) — DLT / MSG91 / Meta ·
[store-policy-assessment.md](store-policy-assessment.md) — Play billing ·
[qa/](qa/) — test plans and the defect register ·
report / block contract: `../../prosiddhi-backend/docs/tasks/backend-2026-11-17-report-block.md` ·
iPhone: `../../prosiddhi-mobile-app/docs/IOS-WORK-BOARD.md` ·
mobile's own tracker: `../../prosiddhi-mobile-app/docs/STATUS.md` ·
Play listing: `../../prosiddhi-mobile-app/docs/PLAY-STORE-LISTING.md`.
