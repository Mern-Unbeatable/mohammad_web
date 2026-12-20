import { useT } from '@/i18n';
import { PANEL_STATE } from '../../utils/plans';
import { featureDisplayLabel } from '../../utils/subscriptionCopy';
import { LABEL_TONE, STATE_STYLE } from './planStateStyle';

const SECTION_TITLE = { light: 'text-deep-blue', dark: 'text-white/60' };

const STATE_LABEL_KEYS = {
  [PANEL_STATE.INCLUDED]: 'pricing.comparison.included',
  [PANEL_STATE.LIMITED]: 'dash.subscriptionPage.limited',
  [PANEL_STATE.UNLIMITED]: 'pricing.comparison.unlimited',
  [PANEL_STATE.UNAVAILABLE]: 'pricing.comparison.notIncluded',
  [PANEL_STATE.ADDON]: 'dash.subscriptionPage.paidAddon',
  [PANEL_STATE.UNDEFINED]: 'dash.subscriptionPage.notYetDefined',
};

const detailLabel = (t, detail) => {
  if (!detail) return detail;
  if (detail === 'Unlimited') return t('pricing.comparison.unlimited');
  if (detail === 'Not included') return t('pricing.comparison.notIncluded');
  if (detail === 'Paid add-on') return t('dash.subscriptionPage.paidAddon');
  const match = String(detail).match(/^Up to (\d+) \/ (month|year)$/);
  if (!match) return detail;
  return t('dash.subscriptionPage.upTo', {
    count: match[1],
    period: t(`pricing.periods.${match[2]}`),
  });
};

const Item = ({ item, tone, t }) => {
  const style = STATE_STYLE[item.state];
  const muted =
    item.state === PANEL_STATE.UNAVAILABLE ||
    item.state === PANEL_STATE.ADDON ||
    item.state === PANEL_STATE.UNDEFINED;
  const stateLabel = STATE_LABEL_KEYS[item.state] ? t(STATE_LABEL_KEYS[item.state]) : style.label;
  return (
    <li data-state={item.state} className="flex items-start gap-2.5">
      <style.Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.icon[tone]}`} strokeWidth={2.5} aria-hidden="true" />
      <span className="sr-only">{stateLabel}: </span>
      <span className={`min-w-0 flex-1 break-words text-[13px] leading-snug ${LABEL_TONE[muted ? 'muted' : 'normal'][tone]}`}>
        {featureDisplayLabel(t, item.key, item.label)}
      </span>
      {item.detail && style.badge ? (
        <span className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold ${style.badge[tone]}`}>
          {detailLabel(t, item.detail)}
        </span>
      ) : null}
    </li>
  );
};

const areaTitle = (t, area) => {
  const key = `dash.subscriptionPage.areas.${area.id}`;
  const translated = t(key);
  return translated === key ? area.label : translated;
};

const Section = ({ title, label = title, tone, children }) => (
  <section aria-label={label} className="mt-5 first:mt-0">
    {title ? <h3 className={`text-[12px] font-bold ${SECTION_TITLE[tone]}`}>{title}</h3> : null}
    <ul className={`space-y-2.5 ${title ? 'mt-2.5' : ''}`}>{children}</ul>
  </section>
);

/**
 * Features, monthly allowances and offers of one tier. Content comes from
 * `toTierPanel`; values that are not configured are labelled as such.
 * `tone="dark"` is for the plan cards; `flat` lists the features without area titles.
 */
const PlanDetailsList = ({ panel, tone = 'light', flat = false }) => {
  const t = useT();
  return (
  <div data-tier={panel.tier}>
    {flat ? (
      <Section title={null} label={t('dash.subscriptionPage.features')} tone={tone}>
        {panel.areas.flatMap((area) => area.items).map((item) => (
          <Item key={item.key} item={item} tone={tone} t={t} />
        ))}
      </Section>
    ) : (
      panel.areas.map((area) => (
        <Section key={area.id} title={areaTitle(t, area)} tone={tone}>
          {area.items.map((item) => (
            <Item key={item.key} item={item} tone={tone} t={t} />
          ))}
        </Section>
      ))
    )}

    <Section title={t('dash.subscriptionPage.allowances')} tone={tone}>
      {panel.allowances.defined ? (
        panel.allowances.items.map((item) => <Item key={item.key} item={item} tone={tone} t={t} />)
      ) : (
        <Item
          tone={tone}
          t={t}
          item={{
            key: 'undefined',
            label: t('dash.subscriptionPage.limitsUndefined'),
            state: PANEL_STATE.UNDEFINED,
          }}
        />
      )}
    </Section>

    <Section title={t('dash.subscriptionPage.offers')} tone={tone}>
      {panel.offers.length ? (
        panel.offers.map((offer) => (
          <Item key={offer} tone={tone} t={t} item={{ key: offer, label: offer, state: PANEL_STATE.INCLUDED }} />
        ))
      ) : (
        <Item
          tone={tone}
          t={t}
          item={{ key: 'none', label: t('dash.subscriptionPage.noOffers'), state: PANEL_STATE.UNDEFINED }}
        />
      )}
    </Section>
  </div>
  );
};

export default PlanDetailsList;
