# Admin settings — structure

Platform settings (`/admin/settings`), three tabs selected with `?tab=membership|sponsored|categories`
(unknown values open Membership):

| Tab               | What it does                                                                                              |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| Membership plans  | Read-only. One card per tier (Basic / Standard / Premium, in the plan-card colours) with its monthly and yearly price, whether it is on sale, VAT basis and billed subscribers. Prices come from Stripe (`GET /admin/subscriptions/plans`). |
| Sponsored pricing | One row per tier (duration + price). A single Save sends every tier.                                       |
| Categories        | Marketplace and general category lists: type a name and press Enter, remove tags with their X, save each list on its own. |

Editable sections show whether anything is unsaved: the footer ("You have unsaved changes" /
"All changes saved") only enables Save once something changed and offers Discard; a tab with
unsaved edits gets an orange dot. Edits live above the tabs, so switching tabs keeps them.

Data comes from `@/features/dash/admin/settings` (`state.adminSettings`).

## Folder layout

```
settings/
├── pages/
│   └── AdminSettingsView.jsx         Header + skeleton / retry card, or SettingsEditor (keyed per load) with tabs
│
├── index.js                          Public API: SETTINGS_PATH
│
├── constant/
│   └── constants.js                  Path, page copy, tabs (+ icons), toast messages
│
├── components/
│   ├── membership/
│   │   ├── MembershipSection.jsx     Stats, "no Stripe price" alert, tier cards, loading / error / empty states
│   │   └── PlanTierCard.jsx          One tier: gradient header, monthly + yearly rows with status pill
│   ├── sections/
│   │   ├── SponsoredSection.jsx      Tier rows (label + price, inline validation) + SaveBar
│   │   └── CategorySection.jsx       Count, add form (Enter), tags, empty state + SaveBar (used twice)
│   └── common/
│       ├── SectionHeader.jsx         Icon tile + title + subtitle (+ optional aside)
│       ├── SaveBar.jsx               Unsaved / saved status, Discard, Save (disabled until changed)
│       ├── PriceField.jsx            Decimal input with € prefix, invalid state
│       └── SettingsLoadError.jsx     Message + Retry
│
├── hooks/
│   ├── useAdminSettings.js           Load / reload, save error toasts → { status, settings, formKey }
│   ├── useSettingsForm.js            Editable + last-saved copy of the settings, `dirty` / `reset` / save per section
│   ├── useSettingsTab.js             `?tab=` ↔ open tab
│   └── useMembershipPlans.js         Loads the plan catalogue for the read-only tab
│
├── utils/
│   ├── settingsForm.js               priceText, parsePrice, tier form, addUniqueCategory, sameList, tiersChanged, isDuplicateCategory, saveLabel
│   └── membershipPlans.js            Admin plan payload → rows, groupPlanRowsByTier, summarizePlans
│
├── test/
│   ├── settingsForm.test.js
│   ├── membershipPlans.test.js
│   └── SettingsViews.test.jsx
│
└── doc/
    └── STRUCTURE.md
```

## Rules

- Hooks own Redux access and toasts; utils are pure; section components
  never dispatch.
- The form state is seeded once from the loaded settings. `SettingsEditor`
  (in the page file) is rendered with `key={loadedRequestId}`, so a reload
  resets the form without a syncing effect.
- Tier colours and icons come from `@/shared/utils/plan/planTier` so they match the plan cards,
  the profile badge and the user Settings page.
