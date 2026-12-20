import BackLink from '@/components/layout/BackLink';
import DashboardPage from '@/components/layout/DashboardPage';
import { SurplusDetailSkeleton } from '@/components/loader';
import Card from '@/components/ui/Card';
import NotFound from '@/modules/error/NotFound';
import { StartConversationModal } from '@/modules/messages';
import { JobPosterCard } from '@/modules/dash/user/recruitment';
import SurplusExpiryBadge from '../components/SurplusExpiryBadge';
import { useSurplusDetail } from '../hooks/useSurplusDetail';
import { SURPLUS_PATH } from '../constant/constants';
import { knownLabel, useT } from '@/i18n';

const kindChipClass = (kind) => {
  const key = String(kind || '').toUpperCase().replace(/\s+/g, '_');
  if (key === 'LOOKING_FOR' || kind === 'Looking For') {
    return 'bg-secondary text-primary';
  }
  return 'bg-[#FEF3C7] text-[#B45309]';
};

const SurplusDetailView = () => {
  const t = useT();
  const detail = useSurplusDetail();
  const { listing, viewer } = detail;

  if (detail.loading) {
    return (
      <DashboardPage>
        <SurplusDetailSkeleton />
      </DashboardPage>
    );
  }

  if (!listing) return <NotFound />;

  const priceLabel =
    listing.priceLabel === 'Free' ? t('dash.surplus.free') : listing.priceLabel;

  return (
    <DashboardPage>
      <BackLink to={SURPLUS_PATH} className="mb-5">
        {t('dash.surplus.back')}
      </BackLink>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-8">
        <div className="min-w-0 space-y-5">
          <Card className="overflow-hidden">
            <div className="space-y-3 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${kindChipClass(listing.kind)}`}
                >
                  {knownLabel(t, 'dash.surplus.kinds', listing.kind)}
                </span>
                <span className="rounded-full bg-[#F2F4F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#64748B]">
                  {knownLabel(t, 'dash.surplus.statuses', listing.statusLabel)}
                </span>
                <SurplusExpiryBadge
                  expiryLabel={listing.expiryLabel}
                  isExpiringSoon={listing.isExpiringSoon}
                  daysUntilExpiry={listing.daysUntilExpiry}
                  className="w-auto"
                />
              </div>
              {listing.supplierReference ? (
                <p className="font-mono text-[12px] text-[#64748B]">
                  {t('dash.surplus.ref', { ref: listing.supplierReference })}
                </p>
              ) : null}
              <h1 className="text-[22px] font-bold text-deep-blue">{listing.title}</h1>
              <p className="text-[14px] text-[#64748B]">
                {t('dash.surplus.quantity')}{' '}
                <span className="font-semibold text-deep-blue">{listing.quantity}</span>
              </p>
              {listing.description ? (
                <p className="whitespace-pre-wrap text-[14px] leading-relaxed text-[#475467]">
                  {listing.description}
                </p>
              ) : null}
            </div>
          </Card>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-[78px] lg:self-start">
          <JobPosterCard
            title={t('dash.surplus.laboratory')}
            owner={{ ...listing.raw?.owner, id: listing.owner.id, name: listing.owner.name }}
            isSelf={viewer?.isOwnListing}
            profileHref={viewer?.profileHref}
          />
          <Card className="space-y-3 p-5">
            <p className="text-[22px] font-bold text-green-primary">{priceLabel}</p>
            <p className="text-[12px] text-[#98A2B3]">
              {knownLabel(t, 'dash.surplus.kinds', listing.pricingType)}
            </p>
            {viewer?.canContact ? (
              <button
                type="button"
                onClick={detail.openContact}
                className="w-full rounded-md bg-primary px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#066BB0]"
              >
                {t('dash.surplus.contactLab')}
              </button>
            ) : null}
            {!viewer?.isOwnListing ? (
              <button
                type="button"
                onClick={detail.toggleSave}
                className="w-full rounded-md border border-[#E4E7EC] px-4 py-2.5 text-[14px] font-semibold text-deep-blue hover:bg-[#F9FAFB]"
              >
                {detail.saved ? t('dash.common.saved') : t('dash.common.saveListing')}
              </button>
            ) : null}
          </Card>
        </aside>
      </div>

      <StartConversationModal
        open={detail.contactOpen}
        title={t('dash.surplus.contactLab')}
        description={t('dash.surplus.askLab', { name: listing.owner.name })}
        placeholder={t('dash.marketplace.stillAvailable')}
        recipient={listing.owner}
        listing={listing.raw}
        onClose={detail.closeContact}
        onSend={detail.sendMessage}
      />
    </DashboardPage>
  );
};

export default SurplusDetailView;
