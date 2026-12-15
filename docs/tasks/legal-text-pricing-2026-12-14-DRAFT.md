# DRAFT — legal text for the three monthly plans (2026-12-14)

**Status (2026-12-15): in the app, all 10 languages, NOT yet signed off by a qualified lawyer.** The text was put into `src/locales/*/legal.json` on 15 Dec (commit `53d370b`) and then reviewed by Claude acting as the lawyer, at Nazir's request — see **Review** at the end. A Claude review is not legal advice: a qualified lawyer should still sign off before release. The version dates are set on release day.
Task P-9 in `docs/tasks/portal-2026-12-14-pricing.md`. English only.

Each block below says where the text lives (`src/locales/en/legal.json`), what it says today, and what we propose. Anything in **[brackets]** is a question for the lawyer. The version dates in `src/lib/legal.ts:65-68` change on the release day, together with backend task B-10.

What the new text must say (from Nazir's decision, 2026-12-14): three monthly plans · price plus 18% GST · a plan runs 30 days · pay again to continue, no auto-renew · unlimited job posts and candidate unlocks while it runs, with a daily unlock limit per plan · renewing early starts the new month when the current one ends · upgrading starts at once, with no refund for unused days · no refunds except the existing ones · a job stays live 30 days, 3 days' grace after a plan ends · earlier purchases keep working until they expire · no trial, no pack, no "credits".

---

## 1. Terms — "Plans, payments and invoices (employers)" (`terms…plans-payments`, lines 544-557)

**Today**

1. Employers buy plans and packs that include Job Posts (to publish jobs) and Candidate Unlocks (to see a candidate's contact details). Prices are shown before GST; GST at 18% is added at checkout.
2. Payments are taken by Razorpay. We do not receive or store your card, UPI or bank details.
3. We issue a GST invoice for every purchase, which you can download from your account.
4. Job Posts and Candidate Unlocks that come with a plan expire when the plan ends, and unused ones are lost. Those from the one-time pack do not expire. The ones closest to expiring are used first.
5. A published job stays live for 30 days. When a plan ends you have 3 days' grace: live jobs stay live and unlocked candidates stay visible, but you cannot post or unlock. After that, your live jobs are closed.
6. Every new employer gets one free trial: 1 Job Post and 3 Candidate Unlocks for 14 days.
7. If you delete a job within 24 hours of publishing it and nobody has applied, we give the Job Post back.
8. Purchases cannot be cancelled and are not refundable, except as our Refund & Cancellation Policy says — for example, we always refund failed or duplicate payments. How plans are delivered is in our Delivery Policy.

**Proposed**

1. Employers buy monthly plans: Basic, Professional and Enterprise. A plan lets you publish any number of jobs and unlock any number of candidates' contact details while it runs, up to a daily limit on unlocks that depends on the plan. The plans also differ in how many users (teammates) can use the account. Prices are shown before GST; GST at 18% is added at checkout.
2. A plan runs for 30 days from the day it starts. It does not renew by itself. To continue, you buy a plan again.
3. If you buy again before your plan ends, the new month starts when the current one ends, so you do not lose any days. If you buy a bigger plan while one is running, the bigger plan starts at once, and we do not refund the days left on the smaller plan. If more than one plan is running, you get the most users and the highest daily unlock limit of them.
4. The daily unlock limit is shared by everyone in your company. It starts again at midnight India time. Opening a candidate you have already unlocked does not count towards it.
5. Payments are taken by Razorpay. We do not receive or store your card, UPI or bank details.
6. We issue a GST invoice for every purchase, which you can download from your account.
7. A published job stays live for 30 days. When a plan ends you have 3 days' grace: live jobs stay live and unlocked candidates stay visible, but you cannot post or unlock. After that, your live jobs are closed.
8. Job Posts and Candidate Unlocks that you bought before 14 December 2026 **[date to confirm]** keep working until they expire, as they were sold to you. The single-post pack does not expire. While you have a running plan, the plan is used first.
9. Purchases cannot be cancelled and are not refundable, except as our Refund & Cancellation Policy says — for example, we always refund failed or duplicate payments. How plans are delivered is in our Delivery Policy.

**Removed:** the free trial (old 6); the delete-a-job refund (old 7) moves to the Refund policy, below. **[Lawyer: is "the single-post pack does not expire" still a promise we must keep? The old Terms said so.]**

---

## 2. Refund & Cancellation Policy (`refund`, lines 53-93)

**`refund.intro` — today:** "This policy covers the plans and packs that employers buy on ProSiddhi. Job seekers never pay, so nothing here applies to them."
**Proposed:** "This policy covers the plans that employers buy on ProSiddhi. Job seekers never pay, so nothing here applies to them."

**`refund.what.body` — today:** "Our plans and packs are digital services. They are added to your employer account as soon as your payment is confirmed, and you can use them straight away."
**Proposed:** "Our plans are digital services. A plan is added to your employer account as soon as your payment is confirmed, and you can use it straight away."

**`refund.cancel.items` — today**
1. Once a plan or pack is added to your account, it cannot be cancelled and is not refundable.
2. A plan runs until its end date. Job posts and candidate unlocks you have not used expire with the plan. Those from the one-time pack do not expire.
3. You do not need to cancel anything. A plan simply ends on its end date. To continue, buy a new one.

**Proposed**
1. Once a plan is added to your account, it cannot be cancelled and is not refundable.
2. A plan runs for 30 days. It does not renew by itself, so you do not need to cancel anything. To continue, buy a plan again.
3. If you buy a bigger plan while one is running, the bigger plan starts at once. We do not refund the days left on the smaller plan.
4. If you bought Job Posts or Candidate Unlocks before 14 December 2026 **[date to confirm]**, they work until they expire, as they were sold to you.

**`refund.always` — no change.** (Failed or duplicate payment, charged more than shown, plan not added within 24 hours.)

**`refund.jobPost` — today:** title "Deleting a job soon after posting"; "If you delete a job within 24 hours of publishing it, and nobody has applied, we give you back that job post."
**Proposed:** "If you posted a job with a Job Post from an earlier purchase, and you delete it within 24 hours of publishing it before anybody has applied, we give you back that Job Post. A job posted while a plan is running does not use a Job Post, so there is nothing to give back." **[Lawyer: keep this at all, or drop it now that new purchases have no Job Posts?]**

`refund.how`, `refund.when`, `refund.help` — no change.

---

## 3. Delivery Policy (`delivery`, lines 94-113)

**`delivery.how.items` — today**
1. Plans and packs are added to your employer account as soon as your payment is confirmed, usually within a few minutes.
2. You can see them in your account and start posting jobs or unlocking candidates straight away.
3. Your GST invoice is ready to download from your account.

**Proposed**
1. A plan is added to your employer account as soon as your payment is confirmed, usually within a few minutes.
2. You can see it in My Plans and start posting jobs or unlocking candidates straight away. If you bought it before your current plan ends, it shows "Starts" with the date the new month begins.
3. Your GST invoice is ready to download from your account.

`delivery.problem` — no change.

---

## 4. Privacy Policy — retention (`privacy…`, line 309)

**Today:** "We keep a few records that do not contain your contact details: that an employer unlocked a profile (their receipt), job posts that were closed, **a one-way code that stops the same person getting a second free trial**, your acceptance of our Terms and this policy, and logs of actions our staff took."

**Proposed:** the same sentence **without** the bold part. **[Lawyer / Nazir: this depends on backend task B-7 — what we do with the existing one-way codes. Delete them, or keep them for a stated time? The wording changes with the answer.]**

---

## 5. Help — "How do credits work?" and two answers (`help.employer…`, lines 739-749)

(Help pages are not legal documents, but they repeat the same promises, so the lawyer should see them.)

**`credits.q` — today:** "How do credits work?" → **Proposed:** "How do plans work?"
**`credits.a` — today:** "There are two kinds. A Job Post is used each time you publish a job. A Candidate Unlock is used the first time you open a candidate's contact details. Looking at a candidate you already unlocked costs nothing more. They come in plans, and a plan's Job Posts and Candidate Unlocks are lost when it ends, except the single-post pack, which never expires. New employers get a free trial. You can see what you have left on your dashboard, and prices on the Plans page."
**Proposed:** "We have three monthly plans: Basic, Professional and Enterprise. While a plan runs you can publish any number of jobs and unlock any number of candidates, up to a daily limit that depends on the plan. Looking at a candidate you already unlocked is free and does not count. A plan runs for 30 days and does not renew by itself. You can see your plan on your dashboard and in My Plans, and prices on the Plans page."

**`postJob.a` — today:** "…It uses 1 Job Post and goes live once our team approves it. … You get the Job Post back for a deleted job only if nobody has applied and it was posted less than 24 hours ago. Re-listing an expired job uses 1 Job Post. …"
**Proposed:** "Choose Post a Job, fill in the details, and publish. You need an active plan. The job goes live once our team approves it. Under My Jobs you can edit a job, deactivate or activate it, or delete it. Re-listing an expired job keeps it live for 30 more days. A job we do not approve shows under Rejected, with the reason."

**`findCandidates.a` — today:** "… A candidate's phone number stays hidden until you unlock them, which uses 1 Candidate Unlock and asks you to confirm first. …"
**Proposed:** "… A candidate's phone number stays hidden until you unlock them. You are asked to confirm first, and the box shows how many unlocks you have used today. …"

---

## 6. About page (`about`, line 33)

"Employers post jobs and search for candidates. They pay for this with plans bought on our website." — **no change needed.**

---

## Questions for Nazir / the lawyer

1. Date from which "earlier purchases" are described (we used 14 Dec 2026).
2. Does the single-post pack still have to "never expire"?
3. Privacy: what happens to the stored free-trial codes (needs the backend decision B-7).
4. Is "no refund for the unused days of the smaller plan" acceptable as written for an upgrade?
5. Should the Terms say the daily limits (50 / 100 / 200) or only "a daily limit that depends on the plan"? The draft uses the second, so a later change of numbers needs no new Terms version.

---

## Review (2026-12-15, Claude acting as the lawyer)

The text in `src/locales/en/legal.json` is now the reviewed version. Answers to the questions above:

1. **Date.** Not "14 December 2026": the old plans stay on sale until release day, so that date would leave out anyone who buys between now and then. The text says "before we moved to monthly plans", which points at the real switch. Optional: on release day, when the version dates are set, replace it with the actual date.
2. **Single-post pack.** Keep "does not expire". It was promised when sold; taking it back now would change a paid-for term after the fact.
3. **Privacy line.** Kept as it is, because the codes are still stored (B-7 says do not delete them yet). Advice: the trial no longer exists, so the codes no longer have a purpose and should be deleted (DPDP Act 2023: erase data once its purpose is served). Delete them after the last trial has run out (14 days after release), then remove the line in the next Privacy update.
4. **No refund on upgrade.** Acceptable, because it is stated clearly in the Terms and the Refund policy. Advice: also show it on the checkout screen when a plan is already running (see below), because a refund term should be visible before the customer pays.
5. **Daily limits.** Keep the numbers out of the Terms. Instead the Terms now say the price, users and daily limit are shown on the Plans page before you pay, and that **a plan keeps the terms shown when it was bought** even if the plans change later. That matches what the system does (the terms are copied onto each purchase).

**Other changes made in the review**
- Terms, plans: "any number of candidates … up to a daily limit" contradicted itself. It now says any number of jobs, and unlocks up to a daily limit. Added that each job is still checked by our team.
- Terms, plans: "a bigger plan" is now "a plan with more users", and a same-size or smaller plan bought early starts when the current one ends (that is how the system decides).
- Terms, plans: new item — when a company has more users than its plan allows, the most recently added users are paused; the owner never is (checked in `prosiddhi-backend/src/services/employer-context.service.ts:627-649`).
- Terms, leaving and suspension: a running plan is not refunded when you delete your account; while an account is suspended its plan cannot be used and its days keep running (nothing in the backend pauses a plan).
- Refund policy and the help answer: the same wording fixes.

**For Nazir to decide (not in the text)**
- **Checkout screen:** when a plan is running, the payment box should say "This plan starts now. The days left on your current plan are not refunded." (upgrade) or "This plan starts on {date}, when your current plan ends." (renewal), with a link to the Refund policy. Website change, Bharath.
- **Closing an account for no fault of the customer:** today the customer keeps nothing back. A fair rule is to refund the unused days of a running plan. Business decision; add it to the Terms and the Refund policy if you agree.
- **Trial codes:** delete them as in point 3 (backend, Asrar).
