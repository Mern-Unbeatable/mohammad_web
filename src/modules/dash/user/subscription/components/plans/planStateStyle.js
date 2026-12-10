import { Check, Clock, Gauge, Infinity as InfinityIcon, Minus } from 'lucide-react';
import { PANEL_STATE } from '../../utils/plans';

/**
 * Icon, screen-reader text and colours for each way a feature can be offered,
 * on the light plan panel and on the dark plan cards.
 */
export const STATE_STYLE = {
  [PANEL_STATE.INCLUDED]: {
    Icon: Check,
    label: 'Included',
    icon: { light: 'text-green-primary', dark: 'text-green-primary' },
    badge: null,
  },
  [PANEL_STATE.LIMITED]: {
    Icon: Gauge,
    label: 'Limited',
    icon: { light: 'text-primary', dark: 'text-sky-300' },
    badge: { light: 'bg-primary/10 text-primary', dark: 'bg-sky-400/15 text-sky-200' },
  },
  [PANEL_STATE.UNLIMITED]: {
    Icon: InfinityIcon,
    label: 'Unlimited',
    icon: { light: 'text-green-primary', dark: 'text-green-primary' },
    badge: { light: 'bg-green-secondary text-green-primary', dark: 'bg-green-primary/20 text-[#9bd89b]' },
  },
  [PANEL_STATE.UNAVAILABLE]: {
    Icon: Minus,
    label: 'Not included',
    icon: { light: 'text-[#98A2B3]', dark: 'text-white/35' },
    badge: { light: 'bg-[#F2F4F7] text-[#667085]', dark: 'bg-white/10 text-white/55' },
  },
  [PANEL_STATE.ADDON]: {
    Icon: Minus,
    label: 'Paid add-on',
    icon: { light: 'text-[#98A2B3]', dark: 'text-white/35' },
    badge: { light: 'bg-[#F2F4F7] text-[#667085]', dark: 'bg-white/10 text-white/55' },
  },
  [PANEL_STATE.UNDEFINED]: {
    Icon: Clock,
    label: 'Not yet defined',
    icon: { light: 'text-[#98A2B3]', dark: 'text-white/35' },
    badge: null,
  },
};

/** Text colour of a row's label. */
export const LABEL_TONE = {
  normal: { light: 'text-[#475467]', dark: 'text-white/85' },
  muted: { light: 'text-[#98A2B3]', dark: 'text-white/40' },
};
