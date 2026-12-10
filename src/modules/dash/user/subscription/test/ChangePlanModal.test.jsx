import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import ChangePlanModal from '../components/plans/ChangePlanModal';

const YEARLY = { code: 'MEMBER_YEARLY', label: 'Yearly', fullPrice: '€239.88 / year' };

const render = (props) =>
  renderToStaticMarkup(
    <ChangePlanModal open plan={YEARLY} currentPlanLabel="Monthly" onClose={() => {}} onConfirm={() => {}} {...props} />,
  );

describe('ChangePlanModal', () => {
  it('confirms the switch with backend plan details and neutral proration wording', () => {
    const html = render();
    expect(html).toContain('Switch to Yearly?');
    expect(html).toContain('Monthly');
    expect(html).toContain('€239.88 / year');
    expect(html).toContain('prorated difference is charged now');
    expect(html).toContain('credited to your next invoice');
    expect(html).toContain('Keep current plan');
  });

  it('explains that a monthly ↔ yearly switch restarts the billing period and is charged now', () => {
    const html = render({ intervalChange: true });
    expect(html).toContain('starts a new billing period today');
    expect(html).toContain('charged now');
    expect(html).not.toContain('credited to your next invoice');
    expect(html).not.toContain('prorated difference');
  });

  it('shows progress and locks the dialog while switching', () => {
    const html = render({ changing: true });
    expect(html).toContain('Switching…');
    expect((html.match(/disabled=""/g) || []).length).toBe(3);
  });

  it('renders nothing when closed or without a target plan', () => {
    expect(render({ open: false })).toBe('');
    expect(render({ plan: null })).toBe('');
  });
});
