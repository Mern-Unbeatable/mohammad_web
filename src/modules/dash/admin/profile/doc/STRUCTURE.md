# Admin profile — structure

The admin's own account page (`/admin/profile`): a profile header (brand cover, avatar upload,
name, email, Administrator badge) and two tabs selected with `?tab=account|security`
(unknown values open Account). Data comes from `@/features/dash/admin/profile`
(`state.adminProfile`).

| Tab      | What it does                                                                                              |
| -------- | --------------------------------------------------------------------------------------------------------- |
| Account  | Edit the display name. The email is the sign-in, so it is shown locked. Save stays disabled until the name changes; Discard restores the saved name; the tab shows an orange dot while there are unsaved edits. |
| Security | Change password with the requirements (same rules as the server) ticking off as you type, and a mismatch hint. |

## Data kept in Redux

The profile (`user`) and the name field (`form`) live in `state.adminProfile`. After the first load a later visit shows them at once and refreshes in the background (no skeleton), and a refresh keeps a name that was typed but not saved. Sign-out resets the slice. Passwords are deliberately **not** stored: they stay in component state and vanish when you leave the page. In-memory only: a full reload starts fresh.

## Folder layout

```
profile/
├── pages/
│   └── AdminProfileView.jsx          Skeleton while loading, otherwise AdminAccountForm
│
├── index.js                          Public API: PROFILE_PATH
│
├── constant/
│   └── constants.js                  Path, page copy, tabs (+ icons), empty passwords, image types, toast messages
│
├── components/form/
│   ├── AdminAccountForm.jsx          Header, ProfileSummary, tabs, and the open section
│   ├── ProfileSummary.jsx            Cover, AvatarPicker, display name / email, role badge, upload hint
│   ├── AvatarPicker.jsx              Avatar button with hidden file input and upload overlay
│   ├── AccountInfoSection.jsx        Name field, locked email, unsaved / saved footer with Discard + Save
│   └── PasswordSection.jsx           Current / new / confirm + requirements checklist
│
├── hooks/
│   ├── useAdminProfile.js            Load, error toasts, field changes, dirty / reset, profile / avatar / password submit
│   └── useProfileTab.js              `?tab=` ↔ open tab
│
├── utils/
│   └── profileForm.js                avatarFileError, resolveProfileTab, passwordChecks, passwordError, toPasswordPayload, nameChanged
│
├── test/
│   ├── profileForm.test.js
│   └── ProfileViews.test.jsx
│
└── doc/
    └── STRUCTURE.md
```

## Rules

- Pages only wire hooks to components; components never dispatch.
- Hooks own Redux access and toasts; utils are pure.
- While a save is running, the matching submit handler only prevents the
  default, as before.
- Password rules come from `@/shared/utils/auth/passwordRules` (mirrors the backend schema).
- Only the name is saved: the profile update sends first / last name, so the email is not editable.
