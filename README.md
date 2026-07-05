# Himstar Platform

Next.js fullstack MVP for Himstar contest platform.

## Phase Status

| Phase | Module | Status | Done | Pending |
| --- | --- | --- | --- | --- |
| 0 | Foundation | Done | Next.js app, domain folders, env clients, audit logs, permissions, soft delete | Production env values |
| 1 | Auth + Users + KYC | Done | Register/login/logout/me APIs, JWT cookie helpers, email verification, Google OAuth hooks, forgot/reset password, user repo/service, KYC submit/review/list APIs, S3 presigned KYC document upload, auth/KYC/admin KYC pages | Production email provider credentials, Google OAuth credentials, MongoDB data |
| 2 | Contest Management | Done | Contest CRUD APIs, public contest APIs, state transitions, round CRUD APIs, judge assignment fields, admin contest factory UI, public contest list/detail UI | MongoDB data, richer form submit wiring |
| 3 | Enrollment + Payments | Done | Eligibility service, enrollment repo, Razorpay order API, webhook route, transaction repo, participant enrollment list API, payment flow UI | Razorpay production credentials, client-side Razorpay checkout widget |
| 4 | Video Engine | Done | Video upload URL API, S3 presign service, submit API, video repo, admin moderation API, visibility rule, participant studio UI, admin moderation UI | S3 production credentials, browser direct upload wiring |
| 5 | Voting + Leaderboard | Done | Vote API, duplicate vote guard, vote repository, leaderboard snapshots, Redis cache fallback, public leaderboard UI | Socket.IO broadcast wiring, real judge score aggregation |
| 6 | Judge Panel | Done | Judge score API, assigned-contest guard, duplicate score block, score listing API, judge panel UI | Rich video playback in scoring UI |
| 7 | Wallet + Withdrawals | Done | Wallet model, withdrawal request API, admin withdrawal list/review APIs, reserved balance handling, immutable ledger debit on approval, wallet/admin payout UI | Real payout provider integration |
| 8 | Notifications + CMS + Analytics | Done | Notification template CRUD API, CMS pages/banners APIs, analytics summary API, admin notification/CMS/analytics screens | External email/SMS/push dispatch provider wiring |

## Current Routes

- `/`
- `/dashboard`
- `/login`
- `/register`
- `/participant`
- `/participant/kyc`
- `/participant/enrollments`
- `/participant/videos`
- `/admin/videos`
- `/participant/wallet`
- `/admin/withdrawals`
- `/admin/analytics`
- `/admin/cms`
- `/admin/notifications`
- `/leaderboard`
- `/admin/kyc`
- `/admin/contests`
- `/admin/contests/new`
- `/contests/[slug]`
- `/verify-email`
- `/forgot-password`
- `/reset-password`
- `/admin`
- `/contests`
- `/judge`
- `/viewer`
- `/api/health`
- `/api/contests/demo`
- `/api/contests`
- `/api/contests/[slug]`
- `/api/admin/contests`
- `/api/admin/contests/[id]`
- `/api/admin/contests/[id]/transition`
- `/api/admin/contests/[id]/rounds`
- `/api/admin/contest-rounds/[id]`
- `/api/auth/register`
- `/api/auth/login`
- `/api/auth/logout`
- `/api/auth/me`
- `/api/auth/verify-email`
- `/api/auth/forgot-password`
- `/api/auth/reset-password`
- `/api/auth/google/start`
- `/api/auth/google/callback`
- `/api/kyc`
- `/api/admin/kyc`
- `/api/admin/kyc/[id]`
- `/api/uploads/kyc-document`
- `/api/contests/[slug]/enroll/order`
- `/api/payments/razorpay/webhook`
- `/api/participant/enrollments`
- `/api/videos/upload-url`
- `/api/videos/submit`
- `/api/admin/videos`
- `/api/admin/videos/[id]/moderate`
- `/api/contests/[slug]/vote`
- `/api/leaderboard/[contestId]/[roundId]`
- `/api/judge/scores`
- `/api/judge/scores/[contestId]/[roundId]`
- `/api/wallet/withdrawals`
- `/api/admin/withdrawals`
- `/api/admin/withdrawals/[id]`
- `/api/admin/analytics`
- `/api/admin/cms/pages`
- `/api/admin/cms/banners`
- `/api/admin/notification-templates`

## Run

```bash
npm run dev -- --port 3000
```

## Seed Admin

Add `MONGODB_URI` in `.env`, then run:

```bash
npm run seed:admin
```

Optional seed vars:

```bash
ADMIN_SEED_EMAIL=admin@himstar.local
ADMIN_SEED_PASSWORD=
ADMIN_SEED_NAME=Himstar Admin
ADMIN_SEED_PHONE=admin-seed
ADMIN_SEED_RESET_PASSWORD=false
```

## Verify

```bash
npm run lint
npm run test
npm run build
```

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
