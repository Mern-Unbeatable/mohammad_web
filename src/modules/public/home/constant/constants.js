import {
  Briefcase,
  CalendarDays,
  FlaskConical,
  GraduationCap,
  Newspaper,
} from 'lucide-react';

export const HOME_PATH = '/';
export { REGISTER_PATH as JOIN_PATH, LOGIN_PATH } from '@/shared/constants/authPaths';

/** Free period for new accounts; keep in sync with the server's DEFAULT_TRIAL_DAYS. */
export const TRIAL_DAYS = 365;
/** In-page anchors; the public navbar links to these as `/#id`. */
export const HOME_SECTIONS = {
  PLATFORM: 'platform',
  COMMUNITY: 'community',
  MARKETPLACE: 'marketplace',
};

/** "Explore Network" in the hero scrolls here. */
export const EXPLORE_SECTION_ID = HOME_SECTIONS.COMMUNITY;

export const DISCOVER_TAGS = [
  { labelKey: 'home.features.discover.tags.research', icon: FlaskConical },
  { labelKey: 'home.features.discover.tags.jobs', icon: Briefcase },
  { labelKey: 'home.features.discover.tags.events', icon: CalendarDays },
  { labelKey: 'home.features.discover.tags.training', icon: GraduationCap },
  { labelKey: 'home.features.discover.tags.industryNews', icon: Newspaper },
];

/** Intrinsic sizes measured from the downloaded files. */
export const CONNECT_AVATARS = [
  {
    src: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=160&h=160&fit=crop&crop=face',
    width: 160,
    height: 160,
  },
  {
    src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&h=160&fit=crop&crop=face',
    width: 160,
    height: 160,
  },
  {
    src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSqy5ShEFSxwHTFMoD48GNhTteRdlLb51azWU0ibObL5g&s=10',
    width: 554,
    height: 554,
  },
];

export const NETWORK_NODES = [
  {
    id: 'researcher',
    roleKey: 'home.ecosystem.network.nodes.researcher.role',
    labelKey: 'home.ecosystem.network.nodes.researcher.label',
    avatar:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&h=80&fit=crop&crop=face',
    width: 80,
    height: 80,
    className: 'left-0 top-[6%] sm:left-[4%]',
  },
  {
    id: 'laboratory',
    roleKey: 'home.ecosystem.network.nodes.laboratory.role',
    labelKey: 'home.ecosystem.network.nodes.laboratory.label',
    avatar:
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=80&h=80&fit=crop&crop=face',
    width: 80,
    height: 80,
    className: 'right-0 top-[6%] sm:right-[4%]',
  },
  {
    id: 'supplier',
    roleKey: 'home.ecosystem.network.nodes.supplier.role',
    labelKey: 'home.ecosystem.network.nodes.supplier.label',
    avatar:
      'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSqy5ShEFSxwHTFMoD48GNhTteRdlLb51azWU0ibObL5g&s=10',
    width: 554,
    height: 554,
    className: 'bottom-[4%] left-1/2 -translate-x-1/2',
  },
];

export const NETWORK_STATS = [
  { value: '2,500+', labelKey: 'home.ecosystem.network.stats.laboratories' },
  { value: '12K+', labelKey: 'home.ecosystem.network.stats.professionals' },
  { value: '120+', labelKey: 'home.ecosystem.network.stats.countries' },
];

export const MARKETPLACE_ITEMS = [
  {
    titleKey: 'home.ecosystem.marketplace.items.hplc.title',
    priceKey: 'home.ecosystem.marketplace.items.hplc.meta',
  },
  {
    titleKey: 'home.ecosystem.marketplace.items.centrifuge.title',
    priceKey: 'home.ecosystem.marketplace.items.centrifuge.meta',
  },
];
