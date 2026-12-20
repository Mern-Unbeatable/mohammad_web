import { useState } from 'react';
import { Link } from 'react-router';
import {
  Briefcase,
  Building2,
  Clock,
  CreditCard,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
  Sparkles,
  Users,
} from 'lucide-react';
import ZoomableAvatar from '@/components/data-display/ZoomableAvatar/ZoomableAvatar';
import Card from '@/components/ui/Card';
import ExpandableRichText from '@/components/data-display/RichText/ExpandableRichText';
import PresenceDot from '@/components/ui/PresenceDot';
import { useUserPresence } from '@/features/messages/useUserPresence';
import { currentUser } from '@/modules/dash/user/data/dashboard';
import { PLAN_TIERS, memberCoverClass, planTier } from '@/shared/utils/plan/planTier';
import { knownLabel, useT } from '@/i18n';

export const InfoTile = ({ icon, label, value }) => {
  const Icon = icon;
  return (
    <div className="flex items-center gap-3 rounded-lg border border-[#E4E7EC] bg-white p-4 transition-colors hover:border-[#D0D5DD]">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
        <Icon className="h-4 w-4" strokeWidth={2} />
      </div>
      <div className="min-w-0">
        <p className="text-[12px] font-medium leading-none text-[#64748B]">{label}</p>
        <p className="mt-2 break-words text-[14px] font-semibold leading-snug text-deep-blue">{value}</p>
      </div>
    </div>
  );
};

const hasText = (value) => typeof value === 'string' && value.trim() !== '';

export const MetaItem = ({ icon, children }) => {
  const Icon = icon;
  return (
    <li className="inline-flex min-w-0 items-center gap-1.5">
      <Icon aria-hidden className="h-4 w-4 shrink-0 text-[#98A2B3]" strokeWidth={2} />
      <span className="truncate">{children}</span>
    </li>
  );
};

const BADGE_TONES = {
  trial: 'bg-[#FEF9E6] text-[#B8860B]',
  ended: 'bg-[#FEE2E2] text-[#DC2626]',
};

/**
 * "Basic / Standard / Premium Member" in the tier's colour. The tier comes from the plan code;
 * without subscription details (no `planCode`) it stays "Premium Member".
 */
const tierBadge = (user, t) => {
  const tier = PLAN_TIERS[planTier(user.subscription) ?? 'PREMIUM'];
  return {
    icon: tier.Icon,
    className: tier.badge,
    label: t('dash.profile.tierMember', { tier: knownLabel(t, 'dash.profile.tiers', tier.label) }),
  };
};

/** Badge for the member's own membership state; none for accounts without one. */
const membershipBadge = (user, t) => {
  switch (user.membershipStatus) {
    case 'premium':
      return tierBadge(user, t);
    case 'cancelled':
      return user.isActive
        ? tierBadge(user, t)
        : { icon: Clock, tone: 'ended', label: t('dash.profile.membershipEnded') };
    case 'trial':
      return { icon: Sparkles, tone: 'trial', label: t('dash.profile.freeYearMember') };
    case 'expired':
      return {
        icon: Clock,
        tone: 'ended',
        label: user.trialEnded ? t('dash.profile.freeYearEnded') : t('dash.profile.membershipExpired'),
      };
    case 'past_due':
      return { icon: CreditCard, tone: 'ended', label: t('dash.profile.paymentOverdue') };
    default:
      return null;
  }
};

const MembershipBadge = ({ user }) => {
  const t = useT();
  const badge = membershipBadge(user, t);
  if (!badge) return null;
  const Icon = badge.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${badge.className ?? BADGE_TONES[badge.tone]}`}
    >
      <Icon aria-hidden className="h-3.5 w-3.5" strokeWidth={2.25} />
      {badge.label}
    </span>
  );
};

const ProfileHero = ({
  user = currentUser,
  editHref = '/profile/edit',
  messageHref,
  onMessage,
  showMessage = false,
  showEdit = true,
}) => {
  const t = useT();
  const [failedCover, setFailedCover] = useState(null);
  const showCover = hasText(user.coverPhoto) && failedCover !== user.coverPhoto;
  const location = hasText(user.location) ? user.location : user.country;
  const connections = Number(user.connections) || 0;
  const { getStatus } = useUserPresence(user?.id ? [user.id] : []);
  const presence = getStatus(user?.id);
  const isOnline = presence === 'online';
  const showStatus = ['online', 'offline', 'loading'].includes(presence);

  return (
    <Card>
      <div
        className={`relative h-32 overflow-hidden sm:h-36 ${memberCoverClass(user)}`}
      >
        {showCover ? (
          <img
            src={user.coverPhoto}
            alt=""
            onError={() => setFailedCover(user.coverPhoto)}
            className="h-full w-full object-cover opacity-90"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-deep-blue/40 to-transparent" />
      </div>

      <div className="relative px-4 pb-5 pt-3 sm:px-6 sm:pb-6 sm:pt-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
            <ZoomableAvatar
              src={user.avatar}
              alt={user.name}
              initials={user.initials}
              size="xl"
              className="-mt-[4.25rem] shrink-0 self-start sm:-mt-[4.75rem]"
              avatarClassName="border-[3px] border-white shadow-sm"
            />

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <h1 className="text-[24px] font-bold leading-tight tracking-tight text-deep-blue sm:text-[28px]">
                  {user.name}
                </h1>
                {showStatus ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E7EC] bg-[#F9FAFB] px-2.5 py-1 text-[11px] font-semibold text-[#475467]">
                    <span className="relative inline-flex h-2.5 w-2.5 shrink-0">
                      <PresenceDot online={isOnline} />
                    </span>
                    {presence === 'online'
                      ? t('dash.common.online')
                      : presence === 'loading'
                        ? t('dash.profile.checkingStatus')
                        : t('dash.common.offline')}
                  </span>
                ) : null}
                <MembershipBadge user={user} />
              </div>

              {hasText(user.title) ? (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-[15px] font-medium text-[#475467]">
                  <Briefcase aria-hidden className="h-4 w-4 shrink-0 text-primary" strokeWidth={2} />
                  {user.title}
                </p>
              ) : null}

              <ul className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-[#64748B]">
                {hasText(user.company) ? (
                  <MetaItem icon={Building2}>{user.company}</MetaItem>
                ) : null}
                {hasText(location) ? <MetaItem icon={MapPin}>{location}</MetaItem> : null}
                <MetaItem icon={Users}>
                  <span className="font-semibold text-deep-blue">
                    {connections.toLocaleString()}
                  </span>{' '}
                  {connections === 1 ? t('dash.profile.connection_one') : t('dash.profile.connection_other')}
                </MetaItem>
              </ul>
            </div>
          </div>

          <div className="flex gap-2 lg:mt-1">
            {showMessage && onMessage ? (
              <button
                type="button"
                onClick={onMessage}
                aria-haspopup="dialog"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-primary px-3.5 py-2 text-[12px] font-semibold text-primary hover:bg-secondary sm:flex-none"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {t('dash.common.message')}
              </button>
            ) : showMessage && messageHref ? (
              <Link
                to={messageHref}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-primary px-3.5 py-2 text-[12px] font-semibold text-primary hover:bg-secondary sm:flex-none"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {t('dash.common.message')}
              </Link>
            ) : null}
            {showEdit && editHref ? (
              <Link
                to={editHref}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-primary px-3.5 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#066BB0] sm:w-auto"
              >
                <Pencil className="h-3.5 w-3.5" />
                {t('dash.profile.edit')}
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </Card>
  );
};

/** `narrow` keeps one tile per row from xl up, for side columns. */
export const ContactInfoCard = ({
  user = currentUser,
  showProfessional = false,
  narrow = false,
  accent = false,
}) => {
  const t = useT();
  return (
  <Card className="h-full overflow-hidden">
    <div
      className={`border-b px-5 py-4 sm:px-6 ${accent ? "border-primary bg-primary" : "border-[#E4E7EC]"}`}
    >
      <h2 className={`text-[16px] font-bold ${accent ? "text-white" : "text-deep-blue"}`}>
        {t("dash.profile.contactInfo")}
      </h2>
    </div>
    <div className="p-4 sm:p-5">
      <div
        className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${narrow ? "xl:grid-cols-1" : ""}`}
      >
        <InfoTile icon={Building2} label={t("dash.profile.laboratory")} value={user.company} />
        <InfoTile
          icon={MapPin}
          label={t("dash.common.location")}
          value={hasText(user.location) ? user.location : user.country}
        />
        <InfoTile icon={Mail} label={t("dash.common.email")} value={user.email} />
        <InfoTile icon={Phone} label={t("dash.common.phone")} value={user.phone} />
      </div>

      {showProfessional ? (
        <div className="mt-5 border-t border-[#E4E7EC] pt-5">
          <h3 className="mb-3 text-[16px] font-bold text-deep-blue">{t("dash.profile.professional")}</h3>
          <ExpandableRichText
            text={[user.about, user.aboutExtended].filter(hasText).join("\n\n")}
            className="text-[14px] leading-[1.7] text-[#475467]"
          />
        </div>
      ) : null}
    </div>
  </Card>
  );
};

export default ProfileHero;
