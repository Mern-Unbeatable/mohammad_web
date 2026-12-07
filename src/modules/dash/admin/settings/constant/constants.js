import { Megaphone, Tags, Wallet } from "lucide-react";

export const SETTINGS_PATH = "/admin/settings";

export const PAGE_TITLE = "Settings";
export const PAGE_SUBTITLE =
  "Review membership plans, set sponsored post prices and manage the categories members choose from.";

/* ---------- Tabs (`/admin/settings?tab=categories`) ---------- */

export const TAB_PARAM = "tab";

export const SETTINGS_TAB = {
  MEMBERSHIP: "membership",
  SPONSORED: "sponsored",
  CATEGORIES: "categories",
};

export const SETTINGS_TABS = [
  { id: SETTINGS_TAB.MEMBERSHIP, label: "Membership plans", icon: Wallet },
  { id: SETTINGS_TAB.SPONSORED, label: "Sponsored pricing", icon: Megaphone },
  { id: SETTINGS_TAB.CATEGORIES, label: "Categories", icon: Tags },
];

export const MESSAGES = {
  invalidTier: (label) => `Enter a valid price for ${label}.`,
  SPONSORED_SAVED: "Sponsored pricing saved",
  MARKETPLACE_SAVED: "Marketplace categories saved",
  GENERAL_SAVED: "General categories saved",
};
