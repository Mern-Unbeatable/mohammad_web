import { Check, Clock, Gauge, Infinity as InfinityIcon, Minus } from 'lucide-react';
import { PANEL_STATE } from '../../utils/plans';

/** Icon, colour and screen-reader text for each way a feature can be offered. */
const STATE_STYLE = {
  [PANEL_STATE.INCLUDED]: { Icon: Check, icon: 'text-green-primary', label: 'Included' },
  [PANEL_STATE.LIMITED]: { Icon: Gauge, icon: 'text-primary', label: 'Limited' },
  [PANEL_STATE.UNLIMITED]: { Icon: InfinityIcon, icon: 'text-green-primary', label: 'Unlimited' },
  [PANEL_STATE.UNAVAILABLE]: { Icon: Minus, icon: 'text-[#98A2B3]', label: 'Not included' },
  [PANEL_STATE.UNDEFINED]: { Icon: Clock, icon: 'text-[#98A2B3]', label: 'Not yet defined' },
};

const Item = ({ item }) => {
  const style = STATE_STYLE[item.state];
  const muted = item.state === PANEL_STATE.UNAVAILABLE || item.state === PANEL_STATE.UNDEFINED;
  return (
    <li data-state={item.state} className="flex items-start gap-2.5">
      <style.Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.icon}`} strokeWidth={2.5} aria-hidden="true" />
      <span className="sr-only">{style.label}: </span>
      <span className={`min-w-0 flex-1 break-words text-[13px] leading-snug ${muted ? 'text-[#98A2B3]' : 'text-[#475467]'}`}>
        {item.label}
      </span>
      {item.detail ? (
        <span
          className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold ${
            item.state === PANEL_STATE.LIMITED
              ? 'bg-primary/10 text-primary'
              : item.state === PANEL_STATE.UNLIMITED
                ? 'bg-green-secondary text-green-primary'
                : 'bg-[#F2F4F7] text-[#667085]'
          }`}
        >
          {item.detail}
        </span>
      ) : null}
    </li>
  );
};

const Section = ({ title, children }) => (
  <section aria-label={title} className="mt-5 first:mt-4">
    <h3 className="text-[12px] font-bold text-deep-blue">{title}</h3>
    <ul className="mt-2.5 space-y-2.5">{children}</ul>
  </section>
);

/**
 * Features, monthly allowances and offers of the selected tier. Content comes
 * from `toTierPanel`; values that are not configured are labelled as such.
 */
const PlanDetailsList = ({ panel }) => (
  <div data-tier={panel.tier}>
    {panel.areas.map((area) => (
      <Section key={area.id} title={area.label}>
        {area.items.map((item) => (
          <Item key={item.key} item={item} />
        ))}
      </Section>
    ))}

    <Section title="Monthly allowances">
      {panel.allowances.defined ? (
        panel.allowances.items.map((item) => <Item key={item.key} item={item} />)
      ) : (
        <Item
          item={{
            key: 'undefined',
            label: 'Monthly usage limits are not yet defined for this plan.',
            state: PANEL_STATE.UNDEFINED,
          }}
        />
      )}
    </Section>

    <Section title="Offers">
      {panel.offers.length ? (
        panel.offers.map((offer) => (
          <Item key={offer} item={{ key: offer, label: offer, state: PANEL_STATE.INCLUDED }} />
        ))
      ) : (
        <Item
          item={{ key: 'none', label: 'No offers are available for this plan right now.', state: PANEL_STATE.UNDEFINED }}
        />
      )}
    </Section>
  </div>
);

export default PlanDetailsList;
