# New pricing: three monthly plans — overview (2026-12-14)

**Owner of the plan:** Nazir. **Decided (2026-12-14):** replace the job-post credit plans with three monthly plans, everywhere — server, website, admin console, Android and iPhone.

## What we are building

| Plan | Code | Price per month | Users | Job posts | Candidate unlocks |
|---|---|---|---|---|---|
| Basic | `BASIC_1M` | ₹1,999 + GST | 1 | Unlimited | Unlimited, up to **50 a day** |
| Professional | `PROFESSIONAL_1M` | ₹4,999 + GST | 3 | Unlimited | Unlimited, up to **100 a day** |
| Enterprise | `ENTERPRISE_1M` | ₹9,999 + GST | 7 | Unlimited | Unlimited, up to **200 a day** |

- **GST 18% is added on top**, as today. Charged totals: ₹2,358.82 · ₹5,898.82 · ₹11,798.82.
- **A plan runs 30 days.** The employer **pays by hand** each month on the website. No auto-renew.
- **Removed:** the free trial (1 post + 3 unlocks), the 10% Launch Offer, the Single Post pack, "Quick top-up", and every old plan (1 / 3 / 6 Months, the hidden "Enterprise · 1 Year", the PRO plans).
- **No plan = cannot post or unlock.** The employer can still search candidates and see the short preview, as today.
- **Left out on purpose:** the per-plan features in the 30 Nov spreadsheet (WhatsApp workflows, ATS levels, AI matching, analytics). Not part of this change.

## Rules that stay the same

Razorpay checkout and GST invoices · buying is on the **website only** — the app never shows a price, a buy button or a link to the website (decision D2) · the team / user-limit logic (owner invites, members, suspension when over the limit) · a job stays live 30 days · 3 days' grace after a plan ends, then live jobs close · an unlock is forever.

## Rules that are new

1. **Customers who already paid keep what they bought.** Their old Job Posts and Candidate Unlocks still work until they expire. Single Post pack posts never expire (the Terms promised this). Order: an active plan is used first; old credits only when there is no plan, or the day's unlock limit is used up.
2. **Renewing early does not lose days.** The new month starts when the current one ends. *Example: Basic ends 20 Jan; the employer pays again on 15 Jan → the new month runs 20 Jan – 19 Feb.*
3. **Upgrading starts now.** Users and the unlock limit go up at once. No refund for the unused days of the smaller plan (as today). *Example: on Basic until 20 Jan, buys Professional on 5 Jan → Professional runs 5 Jan – 4 Feb, 3 users from 5 Jan.*
4. **The daily unlock limit is per company** (all users share it), resets at **midnight India time**, and opening a candidate already unlocked does not count.
5. **The highest plan wins** when two run at once (users and unlock limit), the same way users work today.

## Shared contract (backend → all clients)

### `GET /api/plans` — each plan gains three fields

```jsonc
{
  "code": "BASIC_1M", "name": "Basic", "group": "STARTER",
  "billingPeriod": "MONTHLY",          // NEW on this route
  "unlimited": true,                   // NEW — unlimited job posts and unlocks
  "dailyUnlockLimit": 50,              // NEW — null when not unlimited
  "listInr": 1999, "baseInr": 1999, "discountInr": 0, "gstPct": 18, "totalInr": 2358.82,
  "postCredits": 0, "downloadCredits": 0, "seats": 1, "durationDays": 30, "jobLiveDays": 30,
  "features": ["..."], "offer": null
}
```

### `GET /api/employers/me/credits` — new fields (every existing field stays)

```jsonc
{
  "unlimited": true,                   // an unlimited plan is running right now
  "dailyUnlockLimit": 100,             // highest across running plans; null when not unlimited
  "unlocksUsedToday": 12,              // plan unlocks since midnight India time, whole company
  "unlocksResetAt": "2026-12-14T18:30:00.000Z", // next midnight India time
  "currentPlan": {                     // the running unlimited plan with the most users; null when none
    "code": "PROFESSIONAL_1M", "name": "Professional", "seats": 3,
    "dailyUnlockLimit": 100, "startedAt": "...", "expiresAt": "..."
  },
  "planExpiresAt": "...",              // EXISTING — now also counts an early renewal: "covered until"
  "plans": [ { "...": "...", "unlimited": true, "dailyUnlockLimit": 100 } ]  // EXISTING list, 2 new fields
}
```

Old fields (`post`, `download`, `packNeverExpires`, `trial`, `trialGranted`, `hasPurchased`, `seatCap`, `seatsUsed`, `inGracePeriod`, `products`, `role`, `seatStatus`) keep their meaning — they now describe **old credits** only.

### Error codes (branch on `code`, never on the message)

| `code` | HTTP | When | Message (English) |
|---|---|---|---|
| `INSUFFICIENT_POST_CREDITS` | 402 | Post or re-list with **no plan and no old job posts** | "Posting a job needs an active plan." |
| `INSUFFICIENT_DOWNLOAD_CREDITS` | 402 | Unlock with **no plan and no old unlocks** | "Unlocking a candidate needs an active plan." |
| `DAILY_UNLOCK_LIMIT_REACHED` **(new)** | 429 | Unlock with a plan, today's limit used up, no old unlocks | "You have reached today's limit of 50 candidate unlocks. It resets at midnight." |

The `error` detail object is **development-only** (MONETIZATION.md §5.1), so clients read the limit and reset time from `/me/credits`, not from the error.

## Tasks by person

| Doc | Who | Tasks |
|---|---|---|
| `prosiddhi-backend/docs/tasks/backend-2026-12-14-pricing.md` | Asrar | B-1 … B-10 |
| `prosiddhi-frontend/docs/tasks/portal-2026-12-14-pricing.md` | Bharath | P-1 … P-10 |
| `prosiddhi-admin/docs/tasks/admin-2026-12-14-pricing.md` | Prabhjot | A-1 … A-4 |
| `prosiddhi-mobile-app/docs/tasks/mobile-2026-12-14-pricing.md` | Sailaja, Krishna | M-1 … M-7 |

## Release order

1. **Mobile M-1 … M-7** — the new app version goes out first, on Play and the App Store. It must work with the **old** server too (new fields optional).
2. **Lawyer signs off** the new Terms, Refund and Delivery text (portal P-9).
3. **Backend + website + admin, the same day.** `npm run db:migrate` **before** the API restarts. The new Terms version goes live with them (B-10 + P-9).
4. **Then raise the app floor** — `MIN_APP_VERSION_ANDROID` / `MIN_APP_VERSION_IOS` on the server — so old app versions must update. An old version would tell a paying customer "no Job Posts left", because it blocks posting on a zero balance before asking the server.
5. **iPhone:** before the App Store submission, check Apple's current rules for an app that unlocks a subscription bought on the website (M-7).

## Checks after release (QA)

| # | Do this | Expected |
|---|---|---|
| 1 | New employer, no plan: post a job | Refused: "needs an active plan". Website shows View plans; the app shows no button. No trial. |
| 2 | Buy Basic on the website | Charged ₹2,358.82. Invoice says "Basic (BASIC_1M)". |
| 3 | On Basic: post 5 jobs in a row | All succeed. Nothing counts down. |
| 4 | On Basic: unlock 50 candidates | All succeed. The 51st is refused with the daily-limit message. Next day it works again. |
| 5 | Re-open a candidate unlocked earlier | Opens. Does not count toward the limit. |
| 6 | On Basic: invite a teammate | Refused: the plan allows 1 user. |
| 7 | Buy Professional while on Basic | Starts now: 3 users, 100 unlocks a day. |
| 8 | Pay Basic again 5 days before it ends | New month starts on the old end date. |
| 9 | Employer who still holds old pack posts, no plan | Can still post until the old posts run out. |
| 10 | Every screen above in Hindi and Tamil, website and app | Translated, no English. |
