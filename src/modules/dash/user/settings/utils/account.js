import { Briefcase, Building2, Mail, MapPin, Phone, UserRound } from "lucide-react";
import { EMPTY_VALUE, SETTINGS_TAB, SETTINGS_TABS } from "../constant/constants";

/** Tab named by `?tab=`, falling back to the first one for missing or unknown values. */
export const resolveTab = (value) =>
  SETTINGS_TABS.some((tab) => tab.id === value) ? value : SETTINGS_TAB.ACCOUNT;

/** Read-only account rows for the Account tab; empty fields show a dash. */
export const accountRows = (user) => [
  { id: "name", label: "Name", icon: UserRound, value: user?.name },
  { id: "email", label: "Email", icon: Mail, value: user?.email },
  { id: "phone", label: "Phone", icon: Phone, value: user?.phone },
  { id: "title", label: "Job title", icon: Briefcase, value: user?.title },
  { id: "company", label: "Company", icon: Building2, value: user?.company },
  { id: "location", label: "Location", icon: MapPin, value: user?.location },
].map((row) => ({ ...row, value: row.value || EMPTY_VALUE }));
