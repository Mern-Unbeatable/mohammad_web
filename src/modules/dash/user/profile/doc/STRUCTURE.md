# Profile module — structure report

The signed-in user's own profile (`/profile`): hero, subscription details,
"My Posts" activity with edit / report / delete, and submitted reports; plus the
edit-profile form (`/profile/setup`). The subscription card is reused by the
admin user detail page and the form by the supplier profile page.

## Folder layout

```
profile/
├── index.js                  Public API for code outside profile (see below)
│
├── pages/
│   ├── ProfileView.jsx       /profile: wires hooks to ProfilePageContent, cards and modals
│   └── ProfileSetupView.jsx  /profile/setup: wires useProfileSetup to ProfileSetupForm
│
├── components/               Rendering only — no Redux, no API calls
│   ├── setup/
│   │   ├── ProfileSetupForm.jsx        Controlled form fields + submit (shared with supplier profile)
│   │   ├── ProfileMediaHeader.jsx      Cover banner, avatar, title / subtitle
│   │   └── ImagePickButton.jsx         Button backed by a hidden image file input
│   │
│   ├── subscription/
│   │   ├── SubscriptionDetailsCard.jsx Composition: header, rows, renew link, modals
│   │   ├── SubscriptionCardHeader.jsx  Title + settings gear button
│   │   ├── SubscriptionDetailsList.jsx Label / value rows, row icons, status pill
│   │   ├── SubscriptionSettingsModal.jsx Gear dialog, tabs: Billing (history), Actions (change plan, cancel / resume), Manage (card and invoices via Stripe portal)
│   │   └── RenewMembershipLink.jsx      Ended / past-due action: link to the membership page
│   │
│   ├── reports/              "My reports" sidebar
│   │   ├── MyReportsCard.jsx       Loading / empty states and the list
│   │   └── ReportRow.jsx           Reason · type, snippet, date, status
│   │
│   └── membership/
│       └── MembershipPrompt.jsx    "Want full access?" link for inactive accounts
│
├── hooks/                    State, effects, dispatches, toasts
│   ├── useProfilePage.js         Load profile + reports, error toasts, show-subscription flag
│   ├── useMyPosts.js             My posts: load, load more, report target, delete flow
│   ├── useProfileSetup.js        Load form, field changes, validate and save
│   ├── useProfileImageUpload.js  Avatar / cover type check, upload, toasts
│   ├── useSubscriptionCard.js    Card view model: rows, status, cancel flow, settings dialog
│   ├── useCancelSubscription.js  Confirm dialog and cancel the signed-in subscription
│   └── useResumeSubscription.js  Confirm dialog and resume a scheduled cancellation
│
├── utils/                    Pure functions, no React
│   ├── subscription.js       Defaults, status key / colour, can-cancel, renew action, detail rows
│   │                         (trial / ended trial / paid / ended / past due), showsSubscriptionCard
│   └── profileSetup.js       Country options, image type check, initials, form validation
│
├── constant/
│   └── constants.js          Routes, membership statuses, reports query, subscription
│                             defaults / colours, image MIME types / accept / hints
│
└── test/
    ├── subscription.test.js
    └── profileSetup.test.js
```

Shared pieces used from elsewhere: `DeletePostModal` (`@/components/modals/common`),
`ProfileSetupLoading` (`@/components/loader/spinners`), `CancelSubscriptionModal` /
`ResumeSubscriptionModal` (`@/modules/dash/user/subscription`), post editing via
`usePostEditor` and the feed's `CreatePostModal` / `ReportPostModal`.

## Layers and rules

| Layer         | Holds                                            | May import                                                     |
| ------------- | ------------------------------------------------ | -------------------------------------------------------------- |
| `pages/`      | Page layout; wires hooks to components           | components, hooks, constants, feed public API                  |
| `components/` | Rendering and local UI state only                | other components, utils, constants; a container may call one view-model hook |
| `hooks/`      | State, side effects, Redux dispatches, API calls | utils, constants, other hooks, `@/features/dash/user/{profile,feed,reports,subscriptions}` |
| `utils/`      | Pure functions, no React                         | constants                                                      |
| `constant/`   | Static values                                    | nothing                                                        |

- Components never dispatch. `SubscriptionDetailsCard` is the one container: it
  reads everything from `useSubscriptionCard` and passes plain props to its
  children, so `SubscriptionCardHeader`, `SubscriptionDetailsList` and
  `SubscriptionSettingsModal` stay presentational.
- `ProfileSetupForm` is fully controlled (`values` + `onChange(key, value)`), so the
  user and supplier pages can each supply their own hook.
- Errors from the profile, reports and posts slices are shown as toasts by the
  hook that loads them.

## How the pages work

```mermaid
flowchart TD
  ProfileView --> useProfilePage & useMyPosts & usePostEditor
  ProfileView --> ProfilePageContent
  ProfilePageContent --> SubscriptionDetailsCard
  SubscriptionDetailsCard --> useSubscriptionCard --> useCancelSubscription
  SubscriptionDetailsCard --> SubscriptionCardHeader & SubscriptionDetailsList & SubscriptionSettingsModal
  ProfilePageContent --> MyReportsCard --> ReportRow
  ProfileView --> MembershipPrompt
  ProfileView --> ReportPostModal & CreatePostModal & DeletePostModal
  ProfileSetupView --> useProfileSetup --> useProfileImageUpload
  ProfileSetupView --> ProfileSetupForm --> ProfileMediaHeader --> ImagePickButton
```

## Public API (`index.js`)

Code outside this folder must import from `@/modules/dash/user/profile` only:

- `SubscriptionDetailsCard` (props: `subscription`, `manageable`, `accent`, `inline`; `inline` lays the actions out under the details via `SubscriptionManagePanel` instead of the gear dialog, both built from `SubscriptionSettingsTabs`),
  used by `AdminUserDetailView`
- `ProfileSetupForm`, used by `SupplierProfileView`

The routes lazy-load the `pages/*View.jsx` files directly.

## Where to add things

| Change                          | Put it in                                                   |
| ------------------------------- | ----------------------------------------------------------- |
| New subscription detail row     | `subscriptionRows` in `utils/subscription.js` (+ icon in `SubscriptionDetailsList`) |
| New membership rule             | `utils/subscription.js` (+ status list in `constant/`)      |
| New profile form field          | `ProfileSetupForm.jsx` (+ rule in `utils/profileSetup.js`)  |
| New upload rule / image type    | `constant/constants.js` + `useProfileImageUpload.js`        |
| New profile sidebar card        | `components/<area>/` + its data in `useProfilePage.js`      |
| New limit or magic value        | `constant/constants.js`                                     |
| Pure data helper                | `utils/` with a test in `test/`                             |

## Refactor summary

| Before                                   | After                                                         |
| ---------------------------------------- | ------------------------------------------------------------- |
| `ProfileSetupForm.jsx` 263 lines with 4 components inline | `ProfileSetupForm` (~110, uses shared `FormField`) + `ProfileMediaHeader` + `ImagePickButton` |
| `SubscriptionDetailsCard.jsx` 127 lines: derivation, state, 3 UI regions | 40-line composition + `useSubscriptionCard` + 3 presentational parts |
| Upload logic inside `useProfileSetup`    | `useProfileImageUpload`                                       |
| `components/layout/MembershipPrompt`     | `components/membership/MembershipPrompt`                      |
| `utils/membership.js` (one function)     | merged into `utils/subscription.js`                           |
| `toInitials` inline in the form          | `utils/profileSetup.js` (tested)                              |
| Accept string duplicated MIME list       | `PROFILE_IMAGE_ACCEPT` derived from `PROFILE_IMAGE_MIME_TYPES` |

- Bug fixed on the way: during a trial, "Billing Cycle" and "Payment Method" showed
  "—" instead of "Not billed yet" / "None (trial)", because the "—" defaults
  defeated the `||` fallback. `orPlaceholder` in `utils/subscription.js` treats
  `EMPTY_VALUE` as empty.
