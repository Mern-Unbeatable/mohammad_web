import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react";
import { ABOUT_PATH } from "@/modules/public/about";
import { CONTACT_PATH } from "@/modules/public/contact";
import { PUBLIC_GENERAL_PATH } from "@/modules/public/general";
import { PRIVACY_PATH, TERMS_PATH } from "@/modules/public/legal";
import {
  JOIN_PATH,
  PRICING_PATH,
} from "@/modules/public/pricing/constant/constants";

/** Social destinations shown under the brand column. */
export const FOOTER_SOCIAL_LINKS = [
  { label: "Twitter", href: "https://twitter.com", icon: Twitter },
  { label: "Facebook", href: "https://facebook.com", icon: Facebook },
  { label: "Instagram", href: "https://instagram.com", icon: Instagram },
  { label: "LinkedIn", href: "https://linkedin.com", icon: Linkedin },
];

/** Company column links. */
export const FOOTER_COMPANY_LINKS = [
  { to: ABOUT_PATH, labelKey: "common.footer.about" },
  { to: PUBLIC_GENERAL_PATH, labelKey: "common.footer.generalPosts" },
  { to: JOIN_PATH, labelKey: "common.footer.joinFree" },
];

/** Help column links. */
export const FOOTER_HELP_LINKS = [
  { to: CONTACT_PATH, labelKey: "common.footer.contactSupport" },
  {
    to: TERMS_PATH,
    labelKey: "common.footer.terms",
    fullLabelKey: "common.footer.termsFull",
  },
  {
    to: PRIVACY_PATH,
    labelKey: "common.footer.privacy",
    fullLabelKey: "common.footer.privacyFull",
  },
];

/** Compact authenticated-dashboard footer links. */
export const AUTH_FOOTER_LINKS = [
  { to: ABOUT_PATH, labelKey: "dash.footer.about" },
  { to: PUBLIC_GENERAL_PATH, labelKey: "dash.footer.general" },
  { to: TERMS_PATH, labelKey: "dash.footer.terms" },
  { to: PRIVACY_PATH, labelKey: "dash.footer.privacy" },
  { to: CONTACT_PATH, labelKey: "dash.footer.contact" },
];
