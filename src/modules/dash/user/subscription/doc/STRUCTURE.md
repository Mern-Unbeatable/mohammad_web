# Subscription module — structure report

The membership page (`/subscription`): status banner, billing-cycle toggle,
plan card with Stripe checkout and cancel, billing history with Stripe
invoices (`PaymentHistoryCard` from `@/components/payments`, anchor
`#billing-history`), and handling of the Stripe return
(`?checkout=success&session_id=…` / `?checkout=cancelled`).

## Folder layout

```
subscription/
├── pages/
│   └── SubscriptionView.jsx   Page: banner, header, plans loading / error, cycle toggle, plan card, cancel modal
│
├── index.js                   Public API for code outside subscription (see below)
│
├── constant/
│   └── constants.js           Routes, checkout params, statuses, cycles + API plan names, banner tones, perks
│
├── components/
│   ├── status/
│   │   └── StatusBanner.jsx         Trial / active / cancelling / ended pill
│   │
│   ├── layout/
│   │   └── SubscriptionHeader.jsx   Title, subtitle, Stripe-not-configured warning
│   │
│   ├── plans/                Plan selection and card
│   │   ├── CycleToggle.jsx          Monthly / Yearly switch
│   │   ├── PlanPricePanel.jsx       Price, perks, main plan button, notice, cancel button
│   │   ├── ChangePlanModal.jsx      Confirms switching the live subscription (ConfirmModal, primary tone)
│   │   └── PlanFeaturesPanel.jsx    Included features, "membership ended" note, profile link
│   │
│   └── (CancelSubscriptionModal lives in @/components/modals/subscription; also used by the profile page)
│
├── hooks/
│   ├── useSubscriptionPage.js  Fetch plans / subscription / profile, derived state, checkout, cancel
│   ├── useBillingCycle.js      Selected cycle; resets to the member's plan when it changes
│   ├── useCheckoutReturn.js    One-time Stripe return handling and refresh
│   ├── runCheckout.js          Subscribe → validate Checkout URL → redirect; refresh state after a refusal
│   ├── runPlanChange.js        Change plan → refresh subscription (+ entitlements when applied/resumed)
│   └── runCancellation.js      Cancel → classify the confirmed outcome → refresh subscription, entitlements, profile
│
├── utils/
│   ├── plans.js                toPlanOptions (offered plans only), planFeatures, toApiPlan,
│   │                           toSubscribeSelection, subscriptionCycle, resolveCycle
│   ├── billingErrors.js        resolveBillingError: shared billing-code guidance + reload target
│   ├── checkout.js             resolveCheckoutError, isSafeCheckoutUrl
│   ├── planChange.js           resolvePlanChangeError, planChangeSuccessMessage, pendingPaymentNotice
│   ├── cancellation.js         cancellationOutcome (scheduled / ended / past due), resolveCancelError,
│   │                           formatAccessDate
│   └── subscriptionStatus.js   PLAN_ACTION, planActionFor, hasLivePaidPlan, isAlreadyOnPlan, canCancel,
│                               showCancelButton, hasMembershipEnded, subscribeLabel, statusBanner
│
├── test/
│   ├── SubscriptionView.test.jsx
│   ├── ChangePlanModal.test.jsx
│   ├── cancellation.test.js
│   ├── checkout.test.js
│   ├── planChange.test.js
│   ├── plans.test.js
│   └── subscriptionStatus.test.js
│
└── doc/
    └── STRUCTURE.md
```

## Layers and rules

| Layer         | Holds                                        | May import                                                  |
| ------------- | -------------------------------------------- | ----------------------------------------------------------- |
| `*View.jsx`   | Page layout; wires one hook to components    | components, hooks                                           |
| `components/` | Rendering only; no dispatch, no toasts       | utils, constants                                            |
| `hooks/`      | State, effects, dispatch, toasts, redirects  | utils, constants, `@/features/dash/user/subscriptions`, `@/features/dash/user/profile` |
| `utils/`      | Pure functions, no React                     | constants, subscription mappers                             |
| `constant/`   | Static values                                | `lucide-react`, `SUPPORT_CONTACT`                           |

- The billing cycle is derived, not synced with effects: the user's choice,
  else the member's current plan, else monthly; if the server doesn't offer
  that cycle, the first offered plan is used.
- The Stripe return is handled once per mount (ref guard) after the initial
  fetches, then the URL params are cleared.
- Checkout sends the plan's backend `planCode` (legacy `plan` interval only for
  payloads without codes). Plans the backend marks unavailable are not offered.
  The `subscribe` thunk ignores repeat submissions while one is in flight, and
  nothing about access changes until the backend confirms payment. Refusals are
  stored in `checkoutError` and shown under the button.
- The main plan button follows `planActionFor`: no live paid plan → checkout;
  another plan → confirm, then `POST /subscriptions/change-plan` with the plan's
  code; the same plan while a cancellation is scheduled → change-plan (the
  backend resumes it); the current plan → disabled. A payment-pending change
  keeps the current plan and shows the invoice link (`planChange`).
- Cancel confirms in `CancelSubscriptionModal`, then `POST /subscriptions/cancel`
  (no body). The outcome shown (access until a date, ended, or past due) comes
  only from the backend response (`cancellation`); refusals go to `cancelError`.
  The thunk skips repeat requests and an already-scheduled cancellation, and
  access is only updated by refetching entitlements afterwards. The profile
  card uses the same `runCancellation`.

## How the page works

```mermaid
flowchart TD
  SubscriptionView --> useSubscriptionPage
  useSubscriptionPage --> useBillingCycle --> resolveCycle
  useSubscriptionPage --> useCheckoutReturn
  SubscriptionView --> StatusBanner & SubscriptionHeader & CycleToggle
  SubscriptionView --> PlanPricePanel & PlanFeaturesPanel & CancelSubscriptionModal
  SubscriptionDetailsCard[profile: SubscriptionDetailsCard] --> CancelSubscriptionModal
```

## Public API (`index.js`)

- `CancelSubscriptionModal` — used by `pages/profile/components/subscription/SubscriptionDetailsCard`.
  Props: `open`, `isTrial`, `pastDue`, `accessUntil`, `saving`, `onClose`, `onConfirm`.
- `runCancellation` — shared cancel flow, used by the profile `useCancelSubscription` hook.

The route lazy-loads `SubscriptionView.jsx` directly.

## Where to add things

| Change                          | Put it in                                             |
| ------------------------------- | ----------------------------------------------------- |
| New status or banner wording    | `utils/subscriptionStatus.js` (+ tone in constants) with a test |
| New billing cycle               | `CYCLE` / `PLAN_API` in constants + `subscriptionCycle` |
| New perk line                   | `PLAN_PERKS` in constants                             |
| New limit, route or magic value | `constant/constants.js`                               |

## Refactor summary

| File                   | Before    | After    |
| ---------------------- | --------- | -------- |
| `SubscriptionView.jsx` | 391 lines | 66 lines |

- `components/subscription/CancelSubscriptionModal.jsx` moved to `components/modals/`;
  the profile page now imports it from `index.js`.
- Fixed the two existing `react-hooks/set-state-in-effect` lint errors (cycle syncing).
