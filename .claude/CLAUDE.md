# ProSiddhi Portal — Claude Operating Instructions

**This repo (`prosiddhi-frontend`) is the PORTAL** — the seeker + employer web app.
Siblings under `c:\dev\Azkashine\Prosiddhi\`: **`prosiddhi-backend`** (the API — Express 5 + Prisma), **`prosiddhi-admin`** (the admin console), and **`prosiddhi-mobile-app`** (Flutter, ~85% built).

## Read these first

1. **`docs/STATUS.md`** — ⭐ **what is done and what is left**, on one short page (rewritten 2026-10-05). Work is tracked in **Jira, R1 board 34** (tickets PJP-200…243). Where STATUS.md and Jira disagree, check both and fix the wrong one. The full history up to 4 Oct is in `docs/_archive/STATUS-history-to-2026-10-04.md`.
2. **`docs/PRODUCT.md`** — what we're building, who for, and the locked rules (incl. what's permanently out of scope).
3. **`docs/MONETIZATION.md`** — the employer billing system: pricing rules, what's built, what's broken.
4. **`docs/DEPLOY.md`** + **`docs/deploy-checklist.md`** — deploy + go-live.

**The defect list is `docs/qa/defect-log.csv`** — one register, 35 rows. Out-of-date docs live in `docs/_archive/` (and `../_archive/` for the root folder) — don't treat them as current.

## Where the product stands *(2026-12-21 — summary; STATUS.md wins)*

**Live:** website + admin since 22 Oct on **Google Cloud** (`asia-south1`); Android app on Google Play (India) since 3 Nov, `1.0.0 (3)`, managed publishing on. **Production is behind staging:** everything merged since 19 Nov is on staging (`api-stg.` / `app-stg.prosiddhi.com`) only.

- **Report / block / suspend (R1-10)** — merged in all four repos (backend 19–26 Nov, admin + website 20 Nov, app 21 Dec). On staging; production after QA signs off.
- **Monthly plans** (decided 14 Dec) — Basic ₹1,999 / 1 user, Professional ₹4,999 / 3, Enterprise ₹9,999 / 7; unlimited posts + unlocks (50 / 100 / 200 a day); no trial, offers or packs. Merged in all four repos 15 Dec; on staging only. Release order: app 1.1.0 (4) on Play first, then backend + website + admin the same day. See `docs/MONETIZATION.md` §0.
- **iPhone app** — 26 Nov target missed. Backend Sign in with Apple (B-7) and review numbers (B-9) are merged; waits on Apple approving the developer account, the iPhone Firebase / Google set-up and the Sign in with Apple button. See `../prosiddhi-mobile-app/docs/IOS-WORK-BOARD.md`.
- **Phone OTP is mandatory at sign-up** in all three apps. Login stays password-based. Don't propose re-adding the `REQUIRE_PHONE_VERIFICATION` switch.
- **Chat and recruiter contact** stay hidden (`CHAT_ENABLED`, `EMPLOYER_CONTACT_VISIBLE` and the `NEXT_PUBLIC_*` flags, all off).
- **Legal** — Privacy + Terms version 2026-10-17 live (10 languages); the plan text (P-9) is in `main` and the draft for the lawyer is ready (17 Dec). Grievance Officer **Rambabu Gorantla**. Left: mailbox, lawyer review.
- ⚠️ **Never `prisma db push`** — use `db:migrate`.
- Day-to-day items: `../PROSIDDHI-TRACKER.md`.
- **10 languages ship on both clients** — en · hi · ta · kn · ml · mr · gu · or · te · bn.

## Hard rules

- **We now own the backend** *(changed 2026-07-12)*. We hold the `prosiddhi-backend` code and make BE changes ourselves — the old "never edit the backend" rule is **retired**. ⚠️ **Coordinate with Asrar before committing to it**, or you'll collide.
- **⛔ Audio is REMOVED from the product** — no application voice message, no chat audio. Don't build it, don't restore it.
- **Always use the `api.ts` client** — never a raw `fetch`.
- **Confirm every API path against the real backend routes** before wiring it. Do not trust a path from a doc or from memory.
- **`npm run type-check` must exit 0** before any commit (a pre-commit hook enforces it).
- **Commit per ticket**, conventional message, **no `Co-Authored-By` trailer**.
- **Stay in locked scope.** Never reintroduce: **Aadhaar**, **escrow / platform-handled payments**, **WebSockets** for chat, **voice transcription**. These are gone, not deferred. *(**`.ics` interview invites** were RE-ADDED to scope 2026-07-16 by Nazir (PO) — permitted for the interview email only; see `docs/PRODUCT.md` §5.)*

## Gates before committing

- `npm run type-check` (exit 0) — a pre-commit hook enforces it
- `npm run lint` and `node scripts/verify-locales.mjs` when the change touches copy or locales
- `/security-review` — Claude CAN run this
- `/code-review` — Claude CAN run this *(permission given by Nazir 2026-08-19; the
  old "reserved for Nazir" rule is retired)*. Use **`high`** on logic or backend
  changes; `medium` is enough for copy-only. `medium` deliberately reports only
  high-confidence findings, so it will pass over clumsy-but-correct code.
  ⚠️ **`/code-review ultra`** is still user-triggered and billed — Claude cannot launch it.
- **`/simplify`** — run it on every non-trivial diff. `type-check`, `lint`,
  `/security-review` and `/code-review medium` all passed a block that walked one
  array five times to produce three values (fixed in `a2f1bc1`). None of those
  gates look for clarity; this one does.

### Code standards Claude must self-check before showing a diff

- **One pass over a collection** unless there is a reason for more. No
  `.filter().reduce()` next to `.map().filter().map()` over the same array.
- **No type predicate that exists only to satisfy the compiler** (`(d): d is Date`).
  If the types need a hint, the shape is usually wrong.
- **No `Math.min(...spread)`** or similar cleverness — write the loop.

## Team

Shaik (owner) · **Nazir** (frontend lead + acting PM — every decision goes to him) · Asrar + Prabhjot Singh (backend; Prabhjot also takes the admin console from 2026-10-05) · Bharath Kumar Srimanthula (portal) · Sailaja + Krishna Kumar (mobile) · Nayan (DevOps; Noor supports) · Nazeeb (Jira: "Nazeebur Rehman Syed"; older docs say "Najeeb") + Farhana (QA).

*(prabhazkashine in the git history = Prabhjot Singh.)*

## Working style

Plan first on multi-file work and wait for a go-ahead. Propose then pause when scope is unclear; execute when it's clear. If you find yourself reasoning toward a decision the docs already locked, defer to the docs — or push back explicitly before changing anything.

**Write in simple English.** Short sentences, plain words, and a concrete example every time. Answer first, detail after. Skip big tables unless asked. Simple words — not simple thinking: still name the file, the line and the commit.
