# Portal tasks — new pricing: three monthly plans (2026-12-14)

**Owner:** Bharath. **Read first:** `docs/tasks/pricing-2026-12-14-overview.md` — the decisions, the shared contract (new fields and error codes) and the release order. These tasks need backend tasks **B-3, B-4, B-5, B-8** for the new fields; until those are on your local backend, the new fields are simply missing, so code every screen to behave as today when a field is absent.

## How to use this doc

Give one task at a time to Claude with this prompt:

> Read `docs/tasks/portal-2026-12-14-pricing.md` and `docs/tasks/pricing-2026-12-14-overview.md`, then do task **P-n** only. Read the files it names first. Plan, wait for my OK, then build. Always use the `api.ts` client, never a raw `fetch`. Confirm every field against the backend (`../prosiddhi-backend`) before using it. Run `npm run type-check`, `npm run lint` and `node scripts/verify-locales.mjs` before you finish.

**Rules for every task**
- All new text goes into `src/locales/en/*.json` **and** the other 9 languages (hi ta kn ml mr gu or te bn) — use the `i18n-translator` agent. Delete keys that are no longer used, in all 10.
- Branch on the backend's `code`, never on the English message.
- Say **"users"**, not "seats", everywhere the employer reads it.
- No prices, plans or trial on any public page (unchanged rule — pricing is only after login).

---

## P-1 — Types for the new fields

**Problem.** The `Plan` and `Wallet` types do not know about unlimited plans, so no screen can use them.

**Cause.** `src/lib/api.ts`: `Plan` (`:2770-2786`), `Wallet` (`:2793-2821`), `HeldPlan` (`:2827-2838`).

**Backend contract.** The overview's "Shared contract" section — confirm against B-8 in `../prosiddhi-backend`.

**Done when**
- `Plan` gains `billingPeriod`, `unlimited?`, `dailyUnlockLimit?`.
- `Wallet` gains `unlimited?`, `dailyUnlockLimit?`, `unlocksUsedToday?`, `unlocksResetAt?`, `currentPlan?` (`{ code, name, seats, dailyUnlockLimit, startedAt, expiresAt } | null`); `HeldPlan` gains `unlimited?`, `dailyUnlockLimit?`.
- Optional (`?`) so the site keeps working against a backend without B-8.
- A shared constant for the new code `DAILY_UNLOCK_LIMIT_REACHED`, next to where the other codes are compared.

## P-2 — The pricing page shows the three monthly plans

**Problem.** The page is built for four job-post plans: "N job posts", "use within N days", three tabs, a "Launching soon" teaser, a quick top-up button and a trial note.

**Cause.**
- `src/components/employer/PricingPlans.tsx`: card `PlanCard` (`:32-107`) — "N job posts" (`:68`), use-within / never-expires (`:46-54`), unlocks only if > 0 (`:55-57`), seats only if > 1 (`:58-60`); tabs (`:30`, `:221-225`, `:265-266`); `LaunchingSoon` (`:148-157`); trial note (`:240`); 4-column grid (`:291`).
- `src/components/employer/PrivatePlan.tsx:90` — the same trial note.
- `src/app/employer/plans/page.tsx:76-85` — "Quick top-up" button; `:117` its modal.
- Copy: `src/locales/*/employer.json` `plans.*` (`:261-315`).

**Done when**
- Three cards, cheapest first. Each shows: plan name (translated — `plans.names.BASIC_1M` etc. in all 10 languages; `planName()` in `src/lib/pricing.ts` looks them up), **"₹1,999 / month"**, "+ 18% GST", **"1 user" / "3 users" / "7 users"** (always, including 1), **"Unlimited job posts"**, **"Unlimited candidate unlocks — up to 50 a day"** (from `dailyUnlockLimit`), "Jobs stay live 30 days" (from `jobLiveDays`), and the Buy button (unchanged → CheckoutModal).
- Driven by the fields, not by plan codes: a card with `unlimited` shows the unlimited lines; otherwise the old lines.
- Tabs and "Launching soon" removed; the grid is 3 columns on wide screens.
- "Quick top-up" button and its modal removed from the plans page.
- Trial note removed from both pages; `plans.trialNote` deleted.
- `plans.subheading` no longer says "Buy job posts…". The sale banner (`:112-145`) needs no change — it shows only while an offer is live, and B-2 ends them all.
- The "Need more? Get a custom plan" card stays.

**Watch out.** The filter `.filter((p) => p.group !== 'PRO')` (`:218`) can stay — the new plans are in group `STARTER`.

**Test.** `/employer/plans` at 375 px, 1024 px and 1440 px, in English and Hindi: three cards, no tabs, no top-up, no trial.

## P-3 — The payment-success message

**Problem.** After paying for Basic the success screen would say "0 job posts added" — the plan grants no credits.

**Cause.** `src/components/employer/CheckoutModal.tsx:502-504` builds the message from `granted.post` / `granted.download`; `:345` falls back to `plan.postCredits`.

**Done when**
- For a plan with `unlimited`: "**Your Basic plan is active.** Unlimited job posts and up to 50 candidate unlocks a day, until {date}." — the date from a fresh `GET /me/credits` (`planExpiresAt`, which already includes an early renewal).
- When the plan was bought early and starts later (its `startedAt` is in the future): "Your next month of Basic starts on {date}."
- Old message kept for a non-unlimited plan (none on sale, but a private link could still sell one).

## P-4 — Remove top-up and the free trial

**Problem.** Top-up sells the Single Post pack, which is retired: the modal would say "Top-up isn't available right now". The trial no longer exists.

**Cause.**
- `src/components/employer/TopUpModal.tsx` (tied to `PACK_SINGLE_POST`, `:25`). Opened from `src/app/employer/plans/page.tsx:117`, `src/app/employer/jobs/page.tsx:528` (re-list) and `src/components/employer/OutOfCreditsUpsell.tsx:88`.
- Trial text: `src/app/employer/jobs/new/page.tsx:176-182` (`jobNew.trialNote`), `src/app/employer/welcome/page.tsx:132-144` (`landing.trialPitch` — shown to visitors), `src/components/employer/CreditWallet.tsx:133-144` (trial banner), `src/components/employer/OutOfCreditsUpsell.tsx:45-48` (trial-ended branch).

**Done when**
- `TopUpModal.tsx` deleted, and every place that opened it sends the employer to `/employer/plans` instead.
- No trial text anywhere. Keys deleted in all 10 languages: `topUp.*`, `plans.quickTopUp`, `plans.trialNote`, `landing.trialPitch`, `jobNew.trialNote`, `postGate.trialEnded*`, `postGate.topUpNow`, `wallet.trialBanner*`.
- The welcome page still reads well without the trial line (no price added — public page).

**Watch out.** An employer who got a trial just before release still holds its credits for up to 14 days; the dashboard shows them as plain balances (P-7). No "free trial" wording is needed for that.

## P-5 — Posting and re-listing: allowed on a plan

**Problem.** The post form blocks itself when the job-post balance is 0 — before asking the server. A Basic customer has a balance of 0 and would be told to buy.

**Cause.**
- `src/app/employer/jobs/new/page.tsx:86` — `wallet.post.balance === 0` swaps the form for `<OutOfCreditsUpsell>` (`:161-162`); `:107-114` handles the server's 402; `:22` `NO_CREDITS_RE` matches the old English message.
- `src/components/employer/OutOfCreditsUpsell.tsx:22-91`.
- Re-list: `src/app/employer/jobs/page.tsx:224-228` (402 → top-up), `:241` confirm (`jobs.confirmRelist`, "uses 1 Job Post").
- Delete: `:246` confirm (`jobs.confirmDelete`), `:253` notice "1 Job Post was returned" (`jobs.creditRefunded`).

**Done when**
- The form is allowed when `wallet.unlimited` **or** `wallet.post.balance > 0`.
- With neither: one plain card — "You need an active plan to post jobs." + **View plans**. Member version: "Ask the account owner to buy a plan." (`postGate.*` rewritten.)
- A 402 `INSUFFICIENT_POST_CREDITS` from the server shows the same card. Branch on the `code`; remove `NO_CREDITS_RE` if nothing else needs it.
- Re-list confirm: on a plan, "Re-list this job for 30 more days?" — no "uses 1 Job Post". With only old credits, keep today's text.
- Deleting a job on a plan: the "1 Job Post was returned" notice does not show (the backend only refunds a job that spent a credit — B-4). The delete confirm (`jobs.confirmDelete`) only mentions the refund when the employer has no plan.

**Test.** Basic customer: post three jobs in a row, re-list an expired one. No plan and no credits: the card shows; a member sees the member text.

## P-6 — Unlocking a candidate: free on a plan, with the daily limit

**Problem.** The unlock button says "uses 1 Candidate Unlock"; at a balance of 0 it skips straight to "Launching soon".

**Cause.** `src/app/employer/workers/[jobSeekerId]/page.tsx`: balance read `:69`, zero-balance branch `:99-108`, 402 handling `:110-135`, button `:216`, confirm modal `:277-308` (uses `wallet.download.balance`), out-of-unlocks dialog reusing `plans.soon.*` (`:310-328`). Copy `candidate.*` (`employer.json:68-88`).

**Done when**
- On a plan, the confirm reads "Unlock {name}'s contact details? **{used} of {limit} unlocks used today.**" (from `unlocksUsedToday`, `dailyUnlockLimit`).
- Limit reached (from the wallet, or a 429 `DAILY_UNLOCK_LIMIT_REACHED`): "You have reached today's limit of {limit} unlocks. It resets at midnight." No buy button.
- No plan and no old unlocks (or a 402 `INSUFFICIENT_DOWNLOAD_CREDITS`): "You need an active plan to unlock candidates." + **View plans** — replacing "Launching soon".
- Re-opening a candidate already unlocked is unchanged (free, no confirm).
- With only old unlocks and no plan, today's text stays.

**Test.** Basic: unlock → count goes up by one; force the limit (backend test data) → message; no plan → View plans.

## P-7 — Dashboard card and My Plans show the plan

**Problem.** The dashboard card "What you have left" shows two balances that will read 0 for every plan customer, plus a pack note and a trial banner.

**Cause.**
- `src/components/employer/CreditWallet.tsx` — tiles `:105-116`, "Buy more" `:71-79`, pack note `:118-120`, trial banner `:133-144`, expiry nudge `:17-31` + `:146-170` (7 days, `:30`).
- `src/app/employer/my-plans/page.tsx` — summary `:83-111`, plan card `:122-172`, group labels `GROUP_KEYS` `:34`, billing labels `:35-41`, packs + trial section `:174-204`, grace banner `:298-310`.
- Shown on the dashboard at `src/app/employer/page.tsx:443-467`.

**Done when**
- With `currentPlan`: the card shows "**Professional** · 3 users · until 14 Jan", "Unlimited job posts", "Candidate unlocks today: 12 of 100".
- Seven days before `planExpiresAt`: "Your plan ends on {date}. Buy again to keep posting." + **Buy a plan** (owner) / "Ask the account owner" (member).
- No plan: "No active plan" + **View plans**.
- Old balances show **only when above 0**, as a small "From earlier purchases: 2 Job Posts" line. Pack note and trial banner removed.
- My Plans: each plan card shows "Unlimited job posts · up to 100 unlocks a day · 3 users" and its dates; a renewal that has not started yet is marked "Starts {date}". No "Starter"/"Pro" label (`GROUP_KEYS` removed). The packs section shows only when an old pack or trial still has credits.

**Test.** Four employers: Basic; Basic + early renewal; old credits only; nothing.

## P-8 — Team page: "users"

**Problem.** The team page talks about "seats" and tells an owner to "buy a plan with more seats" without saying which one. On Basic (1 user) the owner can never invite anyone.

**Cause.** `src/app/employer/team/page.tsx` — usage `:213-224`, full → upsell `:162` + `:342-348`; `src/lib/inviteErrors.ts:22-24` (`NO_SEAT_AVAILABLE`); copy `team.*` (`employer.json:2-33`), `invite.*` (`:34-67`), `myPlans.seatsNote` (`:655`).

**Done when**
- "Seat(s)" becomes "user(s)" in every employer-facing string (`team.*`, `invite.*`, `myPlans.seats*`, page title).
- When full: "Your plan allows {count} user(s). Professional allows 3 and Enterprise allows 7." + **View plans** (owner only). Member text unchanged in meaning.
- `invite.successBody` and `invite.errors.workspaceConflict` no longer mention "Job Posts".

## P-9 — Legal pages (needs the lawyer)

**Do not publish until the lawyer has approved the text.** Write the English first and send it to Nazir for the lawyer; translate after approval.

**Problem.** The Terms, Refund and Delivery pages describe job-post plans, the one-time pack, credits that expire and the free trial.

**Cause.** `src/locales/*/legal.json` (same lines in all 10): about `:33`; refund `:53-93` (esp. `:55`, `:63-65`); delivery (from `:94`); privacy retention `:309` (the trial fingerprint); terms `plans-payments` `:544-560`; help FAQ `credits` `:739-741`. Rendered by `src/app/terms`, `refund-policy`, `delivery-policy`, `privacy`, `about`, `help`.

**Done when**
- The text says: three monthly plans; price + 18% GST; the plan runs 30 days; pay again to continue (no auto-renew); unlimited job posts and unlocks while it runs, with a daily unlock limit per plan; renewing early starts the new month when the current one ends; upgrading starts at once with no refund for unused days; no refunds except the existing carve-outs; job live 30 days and 3 days' grace (unchanged); earlier purchases keep working until they expire.
- No trial, no pack, no "credits".
- The privacy line about the trial fingerprint (`:309`) changed as the lawyer decides (see backend B-7).
- Version dates bumped in `src/lib/legal.ts:65-68`, matching backend B-10. Released the same day as B-10.

## P-10 — Help pages, screenshots and docs

**Done when**
- `src/content/help/employerFaq.tsx` — the questions at `:56` (free trial — delete it), `:98` (delete a job, get the Job Post back), `:122` (what it costs), `:143` (when the plan ends), `:153` (refunds), `:187` (what a Candidate Unlock is) — and `src/content/help/employerGuide.tsx` — `:128`, the "Check your free trial or plan" step `:138-149`, `:159`, `:228`, "Buy a plan" `:235-258`, unlocks `:319-330` — describe the new plans.
- Screenshots retaken in `public/guides/employer/`: `08-dashboard.webp`, `09-my-plans.webp`, `13b-payment-summary.webp`, `14b-invoices-sample.webp`, `20-unlock-confirm.webp`.
- `docs/MONETIZATION.md` rewritten for the new model (keep the history note at the end of §2). `docs/PRODUCT.md` (`:33-34`, `:114`), `docs/STATUS.md`, `docs/help-content-publication-blockers.md`, and the QA cases in `docs/qa/test-cases/01-web-app-test-cases.csv` (WEB-EMP-BILL-*, WEB-EMP-TEAM-*) updated.
