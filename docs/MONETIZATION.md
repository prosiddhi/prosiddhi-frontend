# ProSiddhi — Monetization

**The employer billing system: the rules, what's built, and what's still broken.** ⚠️ **2026-12-14: pricing is changing to three monthly plans — read §0 first. §1–§3 describe the model that is being replaced; they stay true until the backend tasks (B-1…B-10) are deployed** *(21 Dec: merged, on staging, not on production)*. Updated **2026-10-21** (new job-posting catalogue, price offers + launch offer — §2 and §2.1; earlier: seat bugs §6.1–6.3 fixed 2026-07-12).
Consolidated from the former pricing docs (since removed). Verified against the code in both repos.

**Model in one line:** ProSiddhi monetizes the **employer** side only — **job seekers are free forever.** Employers buy **credits** and spend them to **post jobs** and **unlock candidates**, inside time-boxed plans.

---

## 0. The new model — three monthly plans *(decided by Nazir, 2026-12-14; replaces §1–§3 on release day)*

**Tasks:** overview `docs/tasks/pricing-2026-12-14-overview.md` (the decisions, the shared contract, the release order) · portal `docs/tasks/portal-2026-12-14-pricing.md` (P-1…P-10). **Status (21 Dec):** merged in all four repos on 15 Dec — backend PR #32, admin PR #19, website PR #105, app `c0a3d4a` (version 1.1.0 (4)). **On staging, not on production** — production still sells the old packs. ⚠️ On staging the Basic plan is set to 1 day; fix it before testing. The portal screens fall back to the old behaviour while a field is missing, and ship the same day as the backend. The legal text (P-9) is in `main` and goes live with the next website deploy; the lawyer has not seen it yet (draft: `docs/tasks/legal-text-pricing-2026-12-14-DRAFT.md`). Gaps found 20 Dec: Activate on the Inactive tab skips the plan check · "each job stays live 30 days" is misleading when the plan ends sooner · the price label is always "/ month" · the Inactive tab's empty-state text — tracker R1-32.

| Plan | Code | ₹ base / month | Users | Job posts | Candidate unlocks |
|---|---|---|---|---|---|
| Basic | `BASIC_1M` | 1,999 | 1 | unlimited | unlimited, up to **50 a day** |
| Professional | `PROFESSIONAL_1M` | 4,999 | 3 | unlimited | unlimited, up to **100 a day** |
| Enterprise | `ENTERPRISE_1M` | 9,999 | 7 | unlimited | unlimited, up to **200 a day** |

- **GST 18% on top.** A plan runs **30 days**; the employer **pays by hand** each month — no auto-renew. A job still stays live 30 days; 3 days' grace after a plan ends.
- **No plan = cannot post or unlock** (search and snippets still work). **Removed:** free trial, Launch Offer, Single Post pack, Quick top-up, every old plan.
- **Renewing early** starts the new month when the current one ends. **Upgrading** starts at once (no refund of the smaller plan's unused days). **The daily unlock limit is per company**, resets at midnight India time, and re-opening an already-unlocked candidate does not count. **The highest plan wins** when two run at once.
- **Earlier purchases keep working** until they expire (pack posts never expire). An active plan is used first.
- **What the employer reads:** "users", not "seats". "Job Posts" and "Candidate Unlocks" now mean the *old* balances only, shown only while above 0.
- **Contract the portal reads** (all optional, so the site works against an older backend): `GET /plans` → `billingPeriod`, `unlimited`, `dailyUnlockLimit`; `GET /employers/me/credits` → `unlimited`, `dailyUnlockLimit`, `unlocksUsedToday`, `unlocksResetAt`, `currentPlan`, plus the same two on each `plans[]` item. New code **`DAILY_UNLOCK_LIMIT_REACHED`** (429); `INSUFFICIENT_POST_CREDITS` / `INSUFFICIENT_DOWNLOAD_CREDITS` (402) now mean "no plan and no old balance". Branch on the `code`, never the message.
- **Portal rules:** no prices, plans or trial on any public page (pricing only after login). The app (mobile) never shows a price or a buy button.

---

## 1. The two credit types *(old model — see §0)*

- **Post credit** — spent when an employer **publishes a job** (1 per job). The job is live **30 days** (independent of plan length).
- **Download credit** (candidate unlock) — spent the **first time** an employer opens a candidate's **full profile/contact**. Re-viewing or contacting that same candidate again is **free, forever**.

### Naming — what the user sees *(decision, 2026-07-28)*

The word **"credits" is internal only.** In the UI the two types are named for what they buy:

| Internal model | What the employer reads |
|---|---|
| post credit | **Job Posts** |
| download credit | **Candidate Unlocks** |
| the bundles | **Plans** |

**Display layer only — the data model, the API fields and the ledger keep the word `credit`.** Don't rename a column to chase this.

⚠️ **This rename is not a store-policy defence.** It was raised as one; [store-policy-assessment.md](store-policy-assessment.md) §3 shows it makes no difference — a reviewer assesses what the purchase unlocks, not the noun on the button, and "Candidate Unlocks" describes a digital unlock *more* plainly than "credits" did. Worth doing for clarity, worth nothing for Google Play.

*(Recorded here 2026-08-18, moved out of `feature-status-breakdown.md` before that file was deleted.)*

## 2. The plans *(job posts only — Nazir, 2026-10-20)*

Employers buy **job posts only** for now. The pricing page (only after login, `/employer/plans`) has three tabs: **Job posting** (the plans below), **Bundle (Jobs + Database)** and **Database** — both **"Launching soon"**, nothing to buy. Below the plans, a **"Need more? Get a custom plan"** card → **Contact sales** (`/contact`). There is **no pricing on any public page**.

Prices are **base — GST (18%) is added on top at checkout**. Every job stays live **30 days** (server setting `JOB_LIVE_DAYS`, sent to the page as `jobLiveDays`).

| Plan | Code | ₹ base | Job posts | Unlocks | Use within |
|---|---|---|---|---|---|
| Single Post | `PACK_SINGLE_POST` | 549 | 1 | 0 | never expires |
| 1 Month | `STARTER_1M` | 1,499 | 3 | 0 | 30 days |
| 3 Months | `STARTER_3M` | 2,999 | 7 | 0 | 90 days |
| 6 Months | `STARTER_6M` | 5,999 | 15 | 0 | 180 days |

- The codes were kept (the "Top up" button and reports match on code). The four **PRO** plans are **retired**, not deleted — anyone who bought one keeps it to its expiry. Applied by migration `2026-10-20_3_job_posting_catalog`; `prisma/seed.ts` holds the same catalogue for a fresh database.
- **No plan sells candidate unlocks.** The free trial still includes 3 (§3). An employer out of unlocks sees "Launching soon", not a top-up.
- Seats: every plan is 1 seat. Team features stay as they are; more seats come later.
- Before 2026-10-20 the catalogue was 8 plans (Pack ₹499, Starter ₹1,299 / 2,400 / 4,499 with unlocks, Pro ₹8,999–21,999 with seats). Recorded in git (`prisma/seed.ts`).

### 2.1 Price offers (launch / festive discounts) *(2026-10-20)*

- An **offer** = a label ("Launch Offer"), a **% off (1–90)**, which plans (empty = all), a start, and an **optional** end. Managed by **SUPER_ADMIN** in the admin console → **Offers** (create, edit, **End now**). Every change is in the audit log (`OFFER_CREATED / UPDATED / ENDED`). Offers are never deleted, only ended.
- **Applied automatically** — no code to type. At most **one offer per order**: the live one with the highest %, ties to the older offer. They never stack.
- **Price rule:** offer price = list × (100 − %) / 100, **rounded DOWN to whole rupees**, never below ₹1. One function (`price-offer.service.ts`) prices the plan list, checkout and the admin views.
- **GST is charged on the offer price** (a discount shown on the invoice reduces the taxable value). Example, 1 Month at 10%: ₹1,499 − ₹150 = **₹1,349 taxable**, IGST ₹242.82 → **₹1,591.82**.
- **The invoice** shows the plan at list price, **"Less: Launch Offer (10% off)"**, **Taxable value**, GST, Total. The order records the discount, label and % at checkout, so the invoice never changes if the offer is edited or ended later.
- **Decided at checkout, honoured at capture** — if the offer ends while the buyer is paying, they still get it. If it ended *before* they pressed Pay, checkout notices the new price and shows it ("The price has changed") **before** opening Razorpay — nobody is charged a price they did not see.
- **Offer labels are English letters only** — they are printed on the GST invoice, whose PDF font has no Indian-script glyphs.
- **Launch Offer:** 10% off all plans, **no end date**, created by the catalogue migration. Offer prices: **₹494 / ₹1,349 / ₹2,699 / ₹5,399**. The pricing page shows a sale banner while any offer is live.
- **Not built yet:** coupon codes (typed in), stacking, referral codes, an offer report beyond the redemption count.

## 3. Free tier + trial

- **Free tier (always):** a registered employer who hasn't bought anything can register and **search the candidate database, seeing snippets only** (contact hidden). They **cannot post or unlock** until they have credits.
- **Free trial (once):** on account **activation**, an employer gets **1 post + 3 unlock credits, valid 14 days.** Granted **once per employer** — deduped on verified phone/email (individual) or **verified GSTIN** (business), so it can't be farmed by re-registering.
  - *Activation* = email-verify for an individual; **admin approval** for a business (so a business gets its full 14 days from the moment it can actually use the product).

## 4. The rules

**Credits & expiry**
- Credits bundled with a **subscription plan forfeit when that plan expires.** Credits from the **Single Post pack never expire.**
- Credits are spent **soonest-expiring first** (so pack credits are used last).
- **Buy anything, anytime** — any of the 8 plans/packs. There are no separate top-up SKUs.
- **Multiple plans merge into one wallet**, with a **single expiry = the latest active plan's expiry**. No proration. **If seat counts differ, the higher one applies.** *(This last rule is currently broken — see §6.)*

**Money & tax**
- Prices are shown **base + "18% GST"** (exclusive). GST is a separate line at checkout.
- **GSTIN is optional.** Place of supply decides the tax: buyer's state == our state → **CGST + SGST**; otherwise → **IGST**.
- A **GST invoice PDF is always generated** (`INV/YY-YY/NNNNNN`, resets each April) and is downloadable anytime.
- **No refunds in v1.** No cancel button — a plan simply runs to expiry and lapses (renewal = buy again). Chargebacks go through Razorpay's dispute process.

**Lifecycle**
- **Grace period = 3 days.** At expiry, posting and new unlocks are blocked, but **already-live jobs stay live** and **already-unlocked contacts stay visible**. On day 3, active jobs go INACTIVE. Unlocked contacts are **never** clawed back.
- **No reactivation** — once a plan lapses its unused subscription credits are gone. Pack credits survive.

**Safeguards**
- **Delete-refund:** deleting a job returns its post credit **only if** it has **no applications AND is deleted within 24h** of publishing. (Stops post → harvest applicants → delete → repost.)
- **Unlock confirm:** unlocking is an **explicit confirm** ("Use 1 credit to unlock?") — never charged on an accidental view.
- **Editing a published job is always free.**
- **Employer soft-delete:** credits are **frozen, not destroyed** — a restore brings them back.
- **Seeker deletes their account (DPDP):** the unlock row **persists** (the employer really did spend a credit), but we **stop serving the contact** — the card reads *"This candidate is no longer available."* **No refund.** *(We deliberately do NOT snapshot-and-keep serving their contact: that would mean supplying personal data after an erasure request.)*

---

## 5. What's BUILT ✅

Everything below is live on **both** the backend and the portal.

**Backend endpoints**
| Purpose | Endpoint |
|---|---|
| Plan catalog | `GET /api/plans` *(public)* |
| Checkout (Razorpay order) | `POST /api/billing/checkout` |
| Client-side payment verify | `POST /api/billing/verify-payment` |
| Razorpay webhook | `POST /api/webhooks/razorpay` *(HMAC)* |
| Credit wallet | `GET /api/employers/me/credits` |
| Invoices + PDF | `GET /api/employers/me/invoices` · `…/:id/pdf` |
| Candidate search (FTS) | `GET /api/employers/search/workers` |
| Candidate profile (snippet-gated) | `GET /api/employers/candidates/:jobSeekerId` |
| Candidate unlock | `POST /api/employers/candidates/:jobSeekerId/unlock` |
| Unlocked history | `GET /api/employers/me/unlocked-candidates` |
| Team seats *(real org membership — 2026-07-12)* | `GET /api/employers/me/team` · `GET /api/employers/me/entitlements` · `POST /api/employers/me/team/invite` · `GET /api/employers/team/invites/:token` *(public peek)* · `POST /api/employers/team/accept-invite` · `DELETE /api/employers/me/team/invites/:inviteId` · `DELETE /api/employers/me/team/:membershipId` |
| Admin monetization *(2026-07-12)* | `GET /api/admin/monetization/{payments,invoices,employers}` · `pendingVerifications` on `GET /api/admin/dashboard/stats` |

**Mechanics**
- **Credit ledger** — every purchase creates a *lot* (kind, source, amount, expiry); spending draws lots soonest-expiring-first. Every grant/spend is written to an append-only audit table. This one model gives us merging, mixed expiries and the never-expiring pack for free.
- **Gates** — publishing spends a post credit *before* the job is created (402 at zero); unlocking spends a download credit **and** records the unlock **in one transaction**, so a concurrent double-click cannot lose a credit.
- **Payments** — the webhook **and** the client-verify path both grant credits, but they share an atomic claim, so they **cannot double-grant**. Every Razorpay delivery is recorded in an audit log.
- **Crons** (daily, 03:00 IST) — expire jobs past their 30-day window; INACTIVATE jobs of employers past the 3-day grace.

**Portal screens** — pricing page, Razorpay checkout, credit wallet + expiry nudge, post-credit gate + upsell, top-up modal, invoice history + PDF, candidate search + unlock confirm + unlocked history, team roster/invite/accept/remove.

### 5.0 ⚠️ The money COPY was wrong until 2026-08-18 — check any new string against these rules

The mechanics below were correct all along; the words shown to the employer were not. A copy audit
(→ `docs/i18n/COPY-DEFECTS.md` §B) found the screens misstating the rules on this page, in ten
languages. Fixed in portal `a1944ab`. If you write new billing copy, these are the traps:

| Was | Why it was wrong |
|---|---|
| Expiry nudge said only that posting would stop | It is the **only** warning before **paid-for credits are forfeited** (§4). It never said so. |
| "Renew" | §4: there is **no reactivation**. Lapsed subscription credits are gone and the button buys a *fresh* plan — "Renew" promised the old balance back. Now "Buy a plan". |
| "pay only for what you use" on the pricing page | False for **7 of the 8 SKUs** — subscription credits are time-boxed and forfeit at expiry. Only the ₹499 pack matches that claim. |
| "Upgrade to a Pro plan" to get more seats | `PRO_6M_1S` is a Pro plan with **one** seat, so it adds none; an owner already on the 3-seat SKU was told to buy what they had. |
| "Unlock contact (1 credit)" | The **button that spends money** was the only string in the flow not naming *which* credit — an employer with post credits but no unlock credits would click expecting it to work. |
| Delete-a-job confirm | Silent on the refund conditions (no applications **and** under 24h, §4). |
| Post gate quoting **₹499** | Base price with no GST note, on a **₹589** charge. |

Two gaps remain unwritten: there is **no non-refundable notice at checkout** (§4 has no refunds and
no cancel button, and a ₹21,999 plan is sold without saying so on screen), and the **seat-suspended
block on post/unlock is untranslated** — a suspended member gets the raw backend English via
`err.message`, an English-only dead end in a ten-language product.

### 5.1 Error-code contract *(2026-07-12, BE)* — branch on `code`, not on the message

Every error response can carry a stable, machine-readable **`code`** (top-level string, `UPPER_SNAKE_CASE`). **Clients MUST branch on `code`, never on the human `message`** — the message is prose and can be reworded or localised at any time.

**The one rule that makes this reliable:**
- **`code` is ALWAYS present** on a response that sets one — in **every** environment, prod included.
- **`error`** (the nested detail object — `kind`, `seatCap`, `seatsUsed`, …) is **DEV-ONLY** (`NODE_ENV=development`). It exists for QA + the FE dev banners; **production clients must not depend on it** and won't receive it. *(This is exactly why `code` was added: the old discriminators lived only in the dev-gated `error`, so in prod there was nothing stable to branch on.)*

**The closed set** (adding a code is additive/safe; renaming or removing one is breaking):

| `code` | HTTP | When | Client remedy |
|---|---|---|---|
| `INSUFFICIENT_POST_CREDITS` | 402 | Posting/activating a job at 0 POST credits | Buy a plan / top-up (POST credits) |
| `INSUFFICIENT_DOWNLOAD_CREDITS` | 402 | Unlocking a candidate at 0 DOWNLOAD credits | Buy a plan / pack (DOWNLOAD credits) |
| `NO_SEAT_AVAILABLE` | 402 | Inviting beyond the plan's seat cap | **Owner** upgrades the plan or removes a teammate |
| `SEAT_SUSPENDED` | 402 | The caller's seat is suspended (team is over cap) | **NOT a credits problem** — see the ⚠️ below |
| `INVITE_EMAIL_MISMATCH` | 403 | Accepting an invite from the wrong account | Sign in with the invited email |
| `WORKSPACE_CONFLICT` | 409 | Invitee already runs their own non-empty workspace | Use a fresh account, or the owner shuts down the other workspace |
| `INVITE_INVALID` | 400 | Invite token invalid / already used / expired | Ask the owner to re-send the invite |
| `INVITE_REJECTED` | 400/404 | Invite refused (self-invite, already a member, **seeker email**, no pending invite) | Show the returned `message`; fix per case |
| `NOT_OWNER` | 403 | A MEMBER attempted an owner-only action (invite / remove / buy) | Only the OWNER can do this |

> ⚠️ **`SEAT_SUSPENDED` must NEVER be surfaced as "buy credits".** The member is over the org's seat cap and **cannot fix it themselves** — they aren't the owner and can't purchase. The remedy is the **OWNER** freeing a seat (remove a teammate) or upgrading the plan. Only `INSUFFICIENT_POST_CREDITS` / `INSUFFICIENT_DOWNLOAD_CREDITS` are "top up" cases; the backend's `SEAT_SUSPENDED` message already says this correctly — don't override it with a credits CTA.

All nine codes are on **authenticated employer routes**; an unauthenticated caller never reaches them. Regression guard: `prosiddhi-backend/scripts/verify-error-codes.ts` (provokes all nine against a prod-mode instance and asserts status + `code` present + `error` absent; and the same against dev asserting `error` present).

---

## 6. What's BROKEN / LEFT

### 6.1 Seat cap reads the wrong plan — ✅ FIXED (2026-07-12, BE)
Was: with two active plans the code took the seats of the **latest-expiring** plan instead of the **highest**, so a 2-seat Pro (170d) + a fresh 1-seat Starter (180d) collapsed to **1 seat**.

Now: one `getEntitlements(employerId)` (`services/employer-context.service.ts`) **aggregates, never picks a plan** — `seatCap = MAX(seats)` and `planExpiresAt = MAX(expiresAt)` over the active non-PACK plans. Packs contribute 0; no active plan → 1 seat. No controller computes seats inline. Buying while a plan is active is not blocked (stacking is intended). *Verified end-to-end: a 2-seat Pro (170d) + 1-seat Starter (180d) now resolves to seatCap 2, walletExpiry 180d.*

### 6.2 Seats are roster-only — ✅ FIXED (2026-07-12, BE)
Was: `User↔Employer` was **1:1** and subscriptions/payments were keyed by **`userId`**, so every teammate had their own Employer row and wallet — a multi-seat plan delivered no shared credits/jobs/unlocks.

Now: a real **shared company workspace**, exactly as the decisions below required.
- **`EmployerUser` membership table** makes `User↔Employer` **1:N** and is the **only** authorization edge. **`Subscription` + `PaymentHistory` re-keyed to `employerId`**, so a plan funds one org wallet.
- **One `resolveEmployerContext(userId) → { employerId, role, seatStatus }`** that every employer-scoped controller routes through (employer, credit, candidate, job, application, chat, billing, documents). No `userId` in any scoping/authz predicate. A data-preserving, reversible migration re-keys the tables and backfills each employer's user as the OWNER seat.
- **Roles: OWNER** (invite/remove, buy plans) vs **MEMBER** (post, unlock, manage). Exactly one OWNER per employer; the OWNER can't be removed. Enforced by partial unique indexes (one OWNER per employer, one live membership per user).
- **Attribution, not authorization** — `Job.createdByUserId` and `EmployerCandidateUnlock.unlockedByUserId` record "posted/unlocked by X"; nothing gates on them. Removal is a **soft revoke**: their jobs stay live, their unlocked candidates stay unlocked, nothing refunded, **no `CreditTransaction` written**; re-invite reactivates the same row.
- **Seat downgrade**: when a bigger plan expires and the cap drops, over-cap members auto-suspend **newest-invited first** (OWNER always protected); a suspended member keeps read access but 402s on post/unlock/buy; auto-restore in invite order when the cap rises. Enforced at **request time** (resolveEmployerContext ranks seats live, so it's correct the instant a plan lapses) **and** in the daily cron (materializes the status column). *Verified: expiring the 2-seat plan with no cron run suspends the member on their next request; the owner is untouched; the cap rising restores them.*

### 6.3 The invite flow — ✅ FIXED (2026-07-12, BE)
Was: an invited teammate was bounced to login, registered separately, then had to click the invite link a **second** time.

Now: `EmployerInvite` with a **signed token returned once and stored only as a SHA-256 hash** (timing-safe compare), **7-day expiry, single-use** (guarded claim), **owner-revocable**, and **bound to `invitedEmail`** — accepting from a different account is a **403**, so the link can't be used to steal a seat. Seat cap is checked at **both** invite and accept. An email already registered as a `JOB_SEEKER` is refused with a clear message; invite creation + token lookup are rate-limited. The public `GET /api/employers/team/invites/:token` peek returns just the bound email + company name so the frontend can register/sign-in inline, **carry the token through auth, and auto-accept** — the link is clicked once. *Verified: wrong-account accept → 403, replay → 400, the whole invite→accept→shared-wallet flow works.*

**FE work remaining:** the portal's `/invite/:token` landing page + carry-token-through-auth plumbing (the backend endpoints are ready).

### 6.4 Go-live configuration *(still needs external config)*
- **Razorpay** — real keys + a real webhook secret (test keys + a `local-dev-*` placeholder today).
- **GST** — Azkashine's real GSTIN on invoices.
- **Admin monetization surface** — ✅ **DONE (2026-07-12)**: backend endpoints + the admin-console UI (`/admin/monetization` — payments · GST invoices · per-employer credits/seats/plan; read-only, since grant/revoke and refunds are v1.1 below).
  - ✅ **CLOSED (verified 2026-08-06).** `GET /api/admin/monetization/invoices/:id/pdf` exists at `admin.routes.ts:489` (shipped `c8242ed`). The admin console's download button is still disabled behind a stale "BE pending" note — enabling it is the only remaining work, and it is console-side, not backend.
- **Outbound notification config** — MSG91 keys + DLT/WhatsApp template approval, FCM service account (the BE adapters are built and no-op safely until configured).
- **OpenAI key** — optional; content-scan degrades gracefully without it.

---

## 7. Deferred to v1.1

Bulk post-packs · download-only top-up SKU · **coupon codes** (automatic % offers are built — §2.1) · enterprise/custom deals (today: "Contact sales") · **chargeback credit-revocation** *(today a customer could dispute a charge and keep the credits)* · **admin manual credit grant/revoke** *(support has no way to fix a failed webhook)* · proration · auto-renewal (RBI e-mandate) · paid "refresh/boost-to-top" · TDS reconciliation.
