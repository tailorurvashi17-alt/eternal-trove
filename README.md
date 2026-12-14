# Eternal Trove — jewellery storefront

A Next.js 15 + PostgreSQL + Prisma starter with a customer storefront, cart, checkout, Razorpay and Stripe payment flows, and a protected admin area.

## Run locally

1. Install Node.js 20+ and PostgreSQL.
2. Copy `.env.example` to `.env` and fill in values.
3. Install and initialize:

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed
npm run dev
```

Open http://localhost:3000. Admin: http://localhost:3000/admin/login.

**Change the seeded admin password before deployment.** The seed reads `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the environment.

## Payment setup

### Razorpay
- Create a Razorpay account and enable test mode.
- Set `NEXT_PUBLIC_RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
- Configure a webhook endpoint at `https://YOUR_DOMAIN/api/webhooks/razorpay` if you add webhook-based reconciliation. Current Razorpay flow verifies the checkout signature server-side at `/api/verify-razorpay`.

### Stripe
- Set `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` (publishable key is not currently needed by hosted Checkout).
- Add a Stripe webhook endpoint `https://YOUR_DOMAIN/api/webhooks/stripe` for `checkout.session.completed`, and set `STRIPE_WEBHOOK_SECRET`.
- Stripe Checkout is hosted by Stripe. Use test keys until your account and domain are approved.

## Production checklist

- Use a managed PostgreSQL database and set a strong random `SESSION_SECRET`.
- Set `NEXT_PUBLIC_SITE_URL` to your HTTPS production URL.
- Use live payment credentials only after completing provider KYC and webhook setup.
- Add rate limiting / bot protection to login and checkout endpoints.
- Add shipping, tax, refund, privacy, terms, return policy, email notifications and customer order lookup before launch.
- Configure image hosting (e.g. Cloudinary or S3) instead of arbitrary remote image URLs.
- Add CSRF/origin checks and robust order idempotency / webhook reconciliation before accepting live payments.
- Test payment success, failure, cancellation, duplicate webhook and stock edge cases.
- Ensure product prices and inventory are managed only by the server/admin.

This is a deployable starter codebase, not a hosted production store. No payment credentials are included. Payment methods remain unavailable until your own provider credentials are configured.
