import enCommon from "./en/common";
import enHome from "./en/home";
import enAbout from "./en/about";
import enContact from "./en/contact";
import enPricing from "./en/pricing";
import enGeneral from "./en/general";
import enLegal from "./en/legal";
import enAuth from "./en/auth";
import enDash from "./en/dash";

import frCommon from "./fr/common";
import frHome from "./fr/home";
import frAbout from "./fr/about";
import frContact from "./fr/contact";
import frPricing from "./fr/pricing";
import frGeneral from "./fr/general";
import frLegal from "./fr/legal";
import frAuth from "./fr/auth";
import frDash from "./fr/dash";

import nlCommon from "./nl/common";
import nlHome from "./nl/home";
import nlAbout from "./nl/about";
import nlContact from "./nl/contact";
import nlPricing from "./nl/pricing";
import nlGeneral from "./nl/general";
import nlLegal from "./nl/legal";
import nlAuth from "./nl/auth";
import nlDash from "./nl/dash";

/** One dictionary per locale; top-level keys are namespaces ("auth.login.title"). */
export const dictionaries = {
  en: {
    common: enCommon,
    home: enHome,
    about: enAbout,
    contact: enContact,
    pricing: enPricing,
    general: enGeneral,
    legal: enLegal,
    auth: enAuth,
    dash: enDash,
  },
  fr: {
    common: frCommon,
    home: frHome,
    about: frAbout,
    contact: frContact,
    pricing: frPricing,
    general: frGeneral,
    legal: frLegal,
    auth: frAuth,
    dash: frDash,
  },
  nl: {
    common: nlCommon,
    home: nlHome,
    about: nlAbout,
    contact: nlContact,
    pricing: nlPricing,
    general: nlGeneral,
    legal: nlLegal,
    auth: nlAuth,
    dash: nlDash,
  },
};
