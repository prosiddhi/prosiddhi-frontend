# ProSiddhi — Status

**Updated 2026-12-21.** This is the one page that says where the project stands.
Where it and Jira disagree, check both and fix the wrong one the same day.
Day-to-day items live in the tracker: `../../PROSIDDHI-TRACKER.md`.

**21 Dec — production is behind staging.** Everything merged since 19 Nov is on staging
only. Checked from outside on 21 Dec: `api.prosiddhi.com` still sells the old job-post
packs and has no report / block routes (`/api/v1/blocks` → 404); `api-stg.prosiddhi.com`
has the monthly plans and report / block (`/api/v1/blocks` → 401).

**What changed since 17 Nov:**
- **19–26 Nov — report / block / suspend (R1-10)** merged on the backend (PR #29, #30,
  #31), the admin console (PR #17) and the website (PR #99, #100). **21 Dec: the app
  part is merged too** (PR #33). On staging; production after the testing team signs off.
- **25 Nov — Sign in with Apple (B-7) and the review phone numbers for Apple's reviewer
  (B-9)** merged on the backend (PR #30).
- **14–15 Dec — new pricing: three monthly plans,** merged in all four repos (backend
  PR #32, admin PR #19, website PR #105, app `c0a3d4a`). On staging, not on production.
  See [MONETIZATION.md](MONETIZATION.md) §0.
- **17 Dec — a draft of the plan Terms for the lawyer** (PR #108, #109).
- **21 Dec — the app's next update is ready in code:** version 1.1.0 (4) with the
  monthly plans, report / block, the company name on job posts and lists that refresh on
  their own (PR #33, #34, #36, #37).

**Next:** test the monthly plans and report / block on staging → put them on production
together (app 1.1.0 on Play first — see §3, Android app) → the iPhone app, once Apple
approves the developer account.

The full history up to 4 Oct is in
[`_archive/STATUS-history-to-2026-10-04.md`](_archive/STATUS-history-to-2026-10-04.md).
Keep this page short.

---

## 1. In one paragraph

**The product is live.** The website launched on 22 Oct on Google Cloud. The Android app
has been on Google Play (India) since 3 Nov. Two big pieces are built and merged in all
four repos but are **on staging only**: report / block / suspend (R1-10) and the new
monthly plans (Basic ₹1,999, Professional ₹4,999, Enterprise ₹9,999). They go to
production after the testing team signs off, with the app update 1.1.0 first. The iPhone
app missed its 26 Nov target: the backend side is done (Sign in with Apple, review
numbers), but Apple has not approved the developer account yet, and the iPhone Firebase
and Google set-up and the Sign in with Apple button are still to do.

## 2. Dates

| Date | What |
|---|---|
| 22 Oct | ✅ **Release 1 launch** — website live on Google Cloud |
| 3 Nov | ✅ Android app live on Google Play (India) |
| 26 Nov | ❌ iPhone app target missed — waits on Apple's approval of the developer account; no new date yet |
| 15 Dec | ✅ Monthly plans merged in all four repos (on staging) |
| 21 Dec | ✅ Report / block merged in the app — now in all four repos (on staging) |
| Jan 2027 | Release 2 |
| Mar 2027 | Release 3 |

The Apple developer account has been in Apple's review since 11 Nov. On 9 Dec Apple
accepted the first details and sent a verification form to our signing-authority
reference; it expires on **23 Dec** (case 103022341299). Nothing on Apple's side (app
record, notification key, TestFlight, App Store page, submission) can start before the
account is approved.

## 3. Where each part stands

### Production today
Live on HTTPS: `https://prosiddhi.com`, `https://api.prosiddhi.com`,
`https://admin.prosiddhi.com` — on **Google Cloud** since 22 Oct. Staging:
`api-stg.prosiddhi.com` / `app-stg.prosiddhi.com`. **Checked 21 Dec:** report / block
and the monthly plans are on staging and not on production (`/api/v1/blocks` answers 401
on staging, 404 on production; production's `/plans` still lists the old packs). ⚠️ On
staging the Basic plan is set to **1 day**, not 30 — fix it in the admin console before
testing. The API reports `environment: development` — deliberate, see
`deploy-checklist.md`.

### Hosting — Google Cloud (Nayan, Noor)
- **Cutover done 22 Oct:** staging and production both run on Google Cloud, region
  **asia-south1 (Mumbai)**. Production project `prosiddhi-prod-510106`; outgoing IP
  **`34.180.50.254`** (the one MSG91 must allow).
- **Built:** Cloud Run (api, web, admin, migrate), Cloud SQL (Postgres), Redis, Cloud
  Storage, Artifact Registry, Secret Manager, external HTTPS load balancer. TLS 1.0 and
  1.1 switched off (11 Nov).
- **Deploys:** `npm run db:migrate` — never `prisma db push`. Report / block and the
  monthly plans each add migrations; run them on the deploy that ships them.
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
- **Report / block / suspend (R1-10) — done.** B-1 … B-6 merged 19 Nov (PR #29); the
  tests, **B-7 Sign in with Apple** and **B-9 review numbers** (`REVIEW_OTP_ENABLED`,
  `REVIEW_OTP_PHONES`) merged 25 Nov (PR #30); D-13 … D-17 merged 26 Nov (PR #31). The
  task doc `docs/tasks/backend-2026-11-17-report-block.md` holds decisions D-1 … D-18.
  B-8 waits on Google sign-in running on the iPhone.
- **Monthly plans (B-1 … B-10) — merged 15 Dec** (PR #32). Task doc
  `docs/tasks/backend-2026-12-14-pricing.md`. **Gap found 20 Dec:** Activate on the
  Inactive tab does not check for a running plan (re-listing an expired job does).
- **Also merged:** private profile photos through signed links (PR #27, 12 Nov) ·
  package updates (PR #28, 12 Nov) · "Printing & Packaging Industry" category (PR #33,
  16 Dec).
- **Still open:** staff alert for a new employer (R1-4) · SAC code and GST check digit
  (R1-8) · `ALLOW_WEAK_PAYMENT_SECRETS` still in the code (R1-22) · `npm audit` on
  21 Dec: 4 High + 7 Moderate (R1-21).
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
- **Monthly plans, P-1 … P-10 — merged 15 Dec** (PR #105; status PR #107). Not yet
  tested against the new backend in a browser — test on staging first. ⚠️ Old backend +
  this website = the top-up and trial routes stop working, so they deploy together.
  **Gaps found 20 Dec:** "Each job stays live for 30 days" is misleading when the plan
  ends sooner · the price label always says "/ month" (`PricingPlans.tsx`), but the admin
  console can set any plan length · the Inactive tab's empty-state text is misleading.
  The 5 help screenshots (08, 09, 13b, 14b, 20) were retaken on 15 Dec (PR #106).
  **Left:** native-reader check of the 9 non-English translations · hardcoded
  "Professional 3 / Enterprise 7" in `team.inviteFull`.
- **P-9 legal text for the plans (Terms, Refund, Delivery, help; 10 languages) is in
  `main` since 21 Dec** (`53d370b`, `46b3a26`). It goes live with the next website
  deploy. The lawyer has not seen it yet: the draft for the lawyer is
  `docs/tasks/legal-text-pricing-2026-12-14-DRAFT.md` (PR #108, #109) — take out its
  "Review (2026-12-15, Claude acting as the lawyer)" section before it goes.
- **Also merged (Nov):** Word uploads for job seekers (PR #97) · file type checked before
  upload (PR #98) · date and approval-text fixes (PR #101 … #104).
- **Still open:** the text fixes (R1-13), the 180-day line on the delete-account page
  (R1-15), the "never asks you to pay" warning (R1-16), "what we don't do" (R1-18).
- **Legal pages (live):** `/about`, `/contact` (with Grievance Officer), `/refund-policy`,
  `/delivery-policy`, `/privacy`, `/terms`, `/help`, `/delete-account`, footer on every
  page incl. the employer dashboard. Privacy Policy and Terms version **2026-10-17**
  (10 languages) and **Download my data** in Settings.
- **11 Nov (on production):** sign-in kept in memory, not browser storage · nonce CSP ·
  name-field checks (PR #95) · new home page with a "Get the app" band.
- **R1-POR-02** (PJP-216) was still *In Progress* in Jira on 17 Oct — the legal work
  covers it; Bharath to check the rest and close it. *(Jira not re-checked on 21 Dec.)*

### Admin console — Prabhjot
- **Done:** R1-ADM-01 (PJP-204) and R1-ADM-02 (PJP-219) · deleted accounts: read-only
  view + Restore · Add User with phone code and resend cooldown.
- **Report / suspend (R1-10), AD-1 … AD-3 — merged 20 Nov** (admin PR #17): a
  reported-users queue on the Reports page · **suspend and unsuspend** accounts, with a
  Suspended banner and tabs. Goes to production with the backend.
- **11 Nov:** sign-in kept in memory; CSP always enforced.
- **23 Nov:** company size label fixed (admin PR #18).
- **Monthly plans, A-1 … A-4 — merged 15 Dec** (admin PR #19; docs `ccf91b5`,
  `d61b427`): create and edit unlimited plans, see a company's plan and unlocks. The
  admin console can set any plan length (`durationDays` 1 … 3650); a change counts only
  for new purchases.

### Android app — Sailaja, Krishna
- **Live on Google Play (India) since 3 Nov** — `1.0.0 (3)`. Managed publishing is on
  (9 Nov): an approved update waits for our click.
- **Done in Nov:** real-phone test of the Play build · upload keystore backed up · Google
  sign-in and push confirmed in the Play build.
- **Built for R1:** mandatory OTP · OTP resend/retry/tries-left (MOB-10, 11, 13) · cities
  by id everywhere · chat follows the server switch · terms acceptance at sign-up and
  re-accept screen · Help/Contact/About open prosiddhi.com · push (FCM).
- **Merged 21 Dec (Nazir):** report / block M-1 … M-5 (PR #33) · the company name sent
  with each job post, M-7 (PR #34) · lists refresh on their own (PR #37) · the
  team-invite link follows the build's server (PR #36). Two review fixes on top
  (`8ebebd0`, `3a8206c`). `flutter analyze` is clean.
- **Monthly plans, M-1 … M-7 — merged 15 Dec** (`c0a3d4a`, Krishna): the app shows the
  running plan and the daily unlock limit, no trial, no prices (purchasing stays
  web-only).
- **Next Play update = 1.1.0 (4)** (in `pubspec.yaml`). It must reach Play **before** the
  backend gets the monthly plans: the old app stops at a zero balance before it asks the
  server. Not uploaded yet as far as the repo shows.
- **Not run on 21 Dec:** `flutter test` — it cannot build on the Windows laptop
  (`pdfium_dart` needs a C compiler). Run it on the Mac before the release.
- **Known:** `test/chat_disabled_test.dart` failed on main on 17 Oct; the test changed on
  21 Oct (`16ce693b`) and has not been re-run here.
- **Not in R1:** invoices on mobile, Download my data in the app.

### iPhone app — Nazir (Mac), mobile devs, Asrar — 26 Nov target missed
- **Decided:** app ID `com.prosiddhi.app` (same as Android), iPhone only (17 Nov) ·
  **both Google sign-in and Sign in with Apple at launch** (19 Nov).
- **Done:** Mac set-up (17–19 Nov): bundle ID, iPhone only, camera and photo permission
  texts in 10 languages, "Update the app" opens the App Store, clear messages when the
  camera or a file pick fails, portrait only, export compliance · backend B-7 and B-9
  (25 Nov) · report / block in the app (21 Dec).
- **Not done (21 Dec):** the iPhone app in Firebase (no `GoogleService-Info.plist`; push
  and analytics still Android-only) · the iPhone OAuth client in Google Cloud · the Sign in
  with Apple button (M-6) · committing the first-build iOS files (A-5, waits on the devs'
  Android test) · a test iPhone.
- **Waiting on:** Apple's approval of the developer account (enrolment `6ZJ3X73Z88`;
  verification form expires 23 Dec) · Apple's rules for a subscription bought on the web
  (the app shows plan status only).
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
- **17 Dec:** the plan Terms draft for the lawyer is ready (website PR #108, #109).
- **Left (business):** create the `grievance@prosiddhi.com` mailbox (tracker R1-1) ·
  lawyer review of Privacy, Terms, Refund and the new plan text (R1-9) · send our point
  of contact to CERT-In and accept the providers' data processing terms (#25).

### Testing — Nazeeb, Farhana
- **Done:** full regression on web and mobile; email codes; Android 9–17 (Sauce Labs) ·
  every payment method with real money (Nov) · the Play build on real phones (Nov).
- **Now:** report / block / suspend and the monthly plans on staging — sign-off before
  they go to production. The web test cases for the plans are in
  `qa/test-cases/01-web-app-test-cases.csv` (P-10).
- **Left:** retest the defect register (QA-09, tracker R1-24) · test every screen on a
  real iPhone (tracker I16).

## 4. Outside approvals

| What | Status |
|---|---|
| **DLT (SMS)** | ✅ Done — header AZKASH, 3 templates, PE-TM chain to MSG91. |
| **D-U-N-S** | ✅ 766393348 (14 Oct). |
| **Google Play Console** | ✅ Organisation account verified 15 Oct (owner biz-ops@azkashine.com). App **live 3 Nov** (India); managed publishing on (9 Nov). |
| **Razorpay KYC** | ✅ Done (Nazir, 17 Oct). Live payments tested with real money (Nov). Payouts to the company's ICICI account — to do (tracker #9). |
| **Apple Developer Program** | ⏳ Organisation enrolment submitted 11 Nov — still in review (`6ZJ3X73Z88`). 9 Dec: verification form sent to our signing-authority reference, expires **23 Dec**; then reply on case 103022341299. Blocks every Apple-side iPhone step. |
| **Meta (WhatsApp)** | Not confirmed. Not needed to launch (tracker N39). |
| **Company Google account for Firebase** | Push works in the Play build (Nov). Moving the project under a company account — *to confirm*. |

## 5. What is blocked on what

- **Apple's approval of the developer account** → app record, notification key,
  TestFlight, App Store page → **submission** → iPhone launch.
- **iPhone app in Firebase + iPhone OAuth client** (Nazir) → notifications, analytics
  and Google sign-in on the iPhone.
- **Sign in with Apple button in the app (M-6)** → submission.
- **Testing team sign-off on staging** → report / block / suspend and the monthly plans
  on production.
- **App 1.1.0 on Play** → the backend can get the monthly plans.
- **The four pricing gaps found 20 Dec** (tracker R1-32) → fix before or soon after the
  plans go live.
- **`grievance@prosiddhi.com` mailbox** → the address on every legal page works.
- **Lawyer review** → policies and the new plan text final.

## 6. Security

- **Confirm** `EXPOSE_OTP_IN_RESPONSE=false` on the Google Cloud production.
- **Done:** R1-BE-09 hardening · admin sign-in safety (R1-ADM-01) · CORS · sign-in tests ·
  employer data allow-list · payment data trimmed · breach runbook · **pen-test
  Report 01: all 5 findings fixed and live (11 Nov)**, incl. TLS 1.0/1.1 off and a nonce
  CSP · **sign-in token kept in memory, renewed from a secure cookie** (website + admin,
  11 Nov).
- **Testers' final list, 24 Nov (tracker R1-20):** website — fixed: TLS, access control,
  input validation; re-opened: file upload, CSP; open: JWT "alg:none" (our code has pinned
  HS256 since 5 Oct, `293c6c7` — ask for a re-test), profile images, OTP disclosure,
  concurrent login, server error on bad input. App — minSdk 24 (High) and 5 crypto /
  SQLite findings, all inside libraries.
- **Open:** answer the open findings and get a re-test (R1-20) · package updates —
  `npm audit` on 21 Dec: backend 4 High + 7 Moderate, website 1 High + 3 Moderate (R1-21)
  · staff two-step sign-in (MFA, R2-1) · profile photos: signed links done in code
  (PR #27, 12 Nov); making the bucket private waits on that code being on production
  (R2-18).

## 7. Moved out of Release 1

- The queue and worker (R1-BE-07) — email-only at launch.
- Mobile "Near me" — hidden.
- Admin extras: content-scan button, approve-a-rejected-post, audit-list sync, queue due
  times, Release phone.
- Anything called "Agent Siddhi".
- **Chat / Messages** — hidden everywhere (`CHAT_ENABLED` off; the portal flag is baked in
  at build time). The code is kept.
- **Recruiter contact on job pages** — hidden (`EMPLOYER_CONTACT_VISIBLE` off).
- Private profile photos (R2-18) — done in code 12 Nov; bucket goes private after it is
  on production.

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

- **14 Dec (pricing):** three monthly plans — Basic ₹1,999 / 1 user, Professional
  ₹4,999 / 3 users, Enterprise ₹9,999 / 7 users · unlimited job posts and unlocks, with a
  daily unlock limit of 50 / 100 / 200 · no trial, no offers, no packs · paid by hand
  each month, 18% GST on top · purchasing stays web-only (D2).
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
