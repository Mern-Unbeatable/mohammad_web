import {
  BarChart3,
  Bell,
  Briefcase,
  FileText,
  FlaskConical,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Newspaper,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingBag,
  User,
  Users,
} from 'lucide-react';

/** Supplier sidebar — grouped like the admin panel for consistent scanning. */
export const supplierNavItems = [
  // Overview
  { to: '/supplier', label: 'Dashboard', labelKey: 'supplier.nav.dashboard', icon: LayoutDashboard, end: true, section: 'Overview', sectionKey: 'supplier.nav.overview' },

  // Content
  { to: '/supplier/ads', label: 'Advertisement', labelKey: 'supplier.nav.ads', icon: Megaphone, section: 'Content', sectionKey: 'supplier.nav.content' },
  { to: '/supplier/recruitment', label: 'Recruitment', labelKey: 'supplier.nav.recruitment', icon: Briefcase, badge: 'newApplications', section: 'Content', sectionKey: 'supplier.nav.content' },
  { to: '/supplier/general', label: 'General Post', labelKey: 'supplier.nav.general', icon: Newspaper, section: 'Content', sectionKey: 'supplier.nav.content' },
  { to: '/supplier/blogs', label: 'Blogs', labelKey: 'supplier.nav.blogs', icon: FileText, section: 'Content', sectionKey: 'supplier.nav.content' },

  // People
  { to: '/supplier/contacts', label: 'Contacts', labelKey: 'supplier.nav.contacts', icon: Users, section: 'People', sectionKey: 'supplier.nav.people' },
  { to: '/supplier/chat', label: 'Chat', labelKey: 'supplier.nav.chat', icon: MessageSquare, badge: 'unreadMessages', section: 'People', sectionKey: 'supplier.nav.people' },

  // Insights
  { to: '/supplier/payments', label: 'Payments', labelKey: 'supplier.nav.payments', icon: Receipt, section: 'Insights', sectionKey: 'supplier.nav.insights' },

  // Account
  { to: '/supplier/notifications', label: 'Notifications', labelKey: 'supplier.nav.notifications', icon: Bell, badge: 'unreadNotifications', section: 'Account', sectionKey: 'supplier.nav.account' },
  { to: '/supplier/profile', label: 'Profile', labelKey: 'supplier.nav.profile', icon: User, section: 'Account', sectionKey: 'supplier.nav.account' },
];

/** Admin sidebar — grouped for consistent scanning. */
export const adminNavItems = [
  // Overview
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true, section: 'Overview' },

  // People
  { to: '/admin/users', label: 'Users', icon: Users, section: 'People' },
  { to: '/admin/chat', label: 'Chat', icon: MessageSquare, badge: 'unreadMessages', section: 'People' },

  // Content
  { to: '/admin/general', label: 'General Post', icon: Newspaper, section: 'Content' },
  { to: '/admin/marketplace', label: 'Marketplace', icon: ShoppingBag, section: 'Content' },
  { to: '/admin/surplus', label: 'Surplus', icon: FlaskConical, section: 'Content' },
  { to: '/admin/recruitment', label: 'Recruitment', icon: Briefcase, section: 'Content' },
  { to: '/admin/advertisement', label: 'Advertisement', icon: Megaphone, section: 'Content' },
  { to: '/admin/blogs', label: 'Blogs', icon: FileText, section: 'Content' },

  // Insights
  { to: '/admin/reports', label: 'Reports', icon: ShieldCheck, section: 'Insights' },
  { to: '/admin/statistics', label: 'Statistics', icon: BarChart3, section: 'Insights' },
  { to: '/admin/payments', label: 'Payments', icon: Receipt, section: 'Insights' },

  // Account
  { to: '/admin/settings', label: 'Settings', icon: Settings, section: 'Account' },
  { to: '/admin/profile', label: 'Profile', icon: User, section: 'Account' },
];
