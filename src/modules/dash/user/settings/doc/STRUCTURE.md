# Settings module — structure report

The signed-in user's settings page (`/settings`), opened from **Settings** in the
top-right avatar menu (and the mobile menu drawer). One page, three tabs, selected
in the address bar with `?tab=account|security|subscription` (unknown values open
Account).

| Tab          | Shows                                                                                   | Backed by                                                   |
| ------------ | --------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Account      | Name, email, phone, job title, company, location (read-only) and an **Edit profile** link | `GET /users/me` (already loaded by the profile feature)      |
| Security     | Change password with a live requirements checklist (8+ chars, uppercase, number, symbol)  | `PATCH /users/me/password` via `changeUserPassword`          |
| Subscription | The profile module's `SubscriptionDetailsCard`; rendered `inline`: no gear button, the plan actions (change plan, cancel / resume), payment method (Stripe portal) and billing history sit directly under the details; a "No active plan" prompt when there is nothing to manage | `GET /subscriptions/me`, Stripe billing portal |

## Folder layout

```
settings/
├── pages/SettingsView.jsx                        Header, tabs, picks the section for the tab
├── components/
│   ├── account/AccountSection.jsx                Read-only rows + Edit profile link
│   ├── security/PasswordSection.jsx              Password form + requirements checklist
│   └── subscription/
│       ├── SubscriptionSection.jsx               Cover + subscription card, or "No active plan" prompt
│       └── PlanCover.jsx                         Banner above the card, coloured by the current tier
├── hooks/
│   ├── useSettingsPage.js                        Loads the profile, reads / writes `?tab=`
│   └── useChangePassword.js                      Form state, validation, request, toasts
├── utils/
│   ├── plan.js                                   Tier from the plan code, cover colours (same as the plan cards)
│   ├── password.js                               Rules mirroring the server schema, validation, payload
│   └── account.js                                Tab resolution, account rows
├── constant/constants.js                         Paths, tabs, messages
└── test/                                         settingsUtils.test.js, SettingsView.test.jsx
```

## Rules

- The password rules in `utils/password.js` mirror `changePasswordSchema` on the server
  (`server/src/modules/user/profile/profile.validators.ts`); change them together.
- The subscription tab reuses the profile module through its public API
  (`@/modules/dash/user/profile`: `SubscriptionDetailsCard`, `showsSubscriptionCard`).
- Email is the sign-in and is not editable here; other details are edited on `/profile/edit`.
- The route is registered in `shared/router/routes/user.routes.jsx`; the menu links live in
  `Components/navigation` (`ProfileDropdown`, `MobileMenuDrawer`, `SETTINGS_PATH`).
