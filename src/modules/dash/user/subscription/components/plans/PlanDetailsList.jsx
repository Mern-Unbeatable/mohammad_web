import { PANEL_STATE } from '../../utils/plans';
import { LABEL_TONE, STATE_STYLE } from './planStateStyle';

const SECTION_TITLE = { light: 'text-deep-blue', dark: 'text-white/60' };

const Item = ({ item, tone }) => {
  const style = STATE_STYLE[item.state];
  const muted =
    item.state === PANEL_STATE.UNAVAILABLE ||
    item.state === PANEL_STATE.ADDON ||
    item.state === PANEL_STATE.UNDEFINED;
  return (
    <li data-state={item.state} className="flex items-start gap-2.5">
      <style.Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.icon[tone]}`} strokeWidth={2.5} aria-hidden="true" />
      <span className="sr-only">{style.label}: </span>
      <span className={`min-w-0 flex-1 break-words text-[13px] leading-snug ${LABEL_TONE[muted ? 'muted' : 'normal'][tone]}`}>
        {item.label}
      </span>
      {item.detail && style.badge ? (
        <span className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold ${style.badge[tone]}`}>
          {item.detail}
        </span>
      ) : null}
    </li>
  );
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
const PlanDetailsList = ({ panel, tone = 'light', flat = false }) => (
  <div data-tier={panel.tier}>
    {flat ? (
      <Section title={null} label="Features" tone={tone}>
        {panel.areas.flatMap((area) => area.items).map((item) => (
          <Item key={item.key} item={item} tone={tone} />
        ))}
      </Section>
    ) : (
      panel.areas.map((area) => (
        <Section key={area.id} title={area.label} tone={tone}>
          {area.items.map((item) => (
            <Item key={item.key} item={item} tone={tone} />
          ))}
        </Section>
      ))
    )}

    <Section title="Monthly allowances" tone={tone}>
      {panel.allowances.defined ? (
        panel.allowances.items.map((item) => <Item key={item.key} item={item} tone={tone} />)
      ) : (
        <Item
          tone={tone}
          item={{
            key: 'undefined',
            label: 'Monthly usage limits are not yet defined for this plan.',
            state: PANEL_STATE.UNDEFINED,
          }}
        />
      )}
    </Section>

    <Section title="Offers" tone={tone}>
      {panel.offers.length ? (
        panel.offers.map((offer) => (
          <Item key={offer} tone={tone} item={{ key: offer, label: offer, state: PANEL_STATE.INCLUDED }} />
        ))
      ) : (
        <Item
          tone={tone}
          item={{ key: 'none', label: 'No offers are available for this plan right now.', state: PANEL_STATE.UNDEFINED }}
        />
      )}
    </Section>
  </div>
);

export default PlanDetailsList;
