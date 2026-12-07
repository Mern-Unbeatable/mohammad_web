import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import ResumeSubscriptionModal from '../subscription/ResumeSubscriptionModal';

const render = (props) =>
  renderToStaticMarkup(<ResumeSubscriptionModal open onClose={() => {}} onConfirm={() => {}} {...props} />);

describe('ResumeSubscriptionModal', () => {
  it('explains that resuming removes the scheduled cancellation, with plan and date', () => {
    const html = render({ planLabel: 'Monthly', price: '€10.00 / month', accessUntil: '15 Jan 2027' });
    expect(html).toContain('Resume your subscription?');
    expect(html).toContain('Monthly');
    expect(html).toContain('€10.00 / month');
    expect(html).toContain('15 Jan 2027');
    expect(html).toContain('removes the scheduled cancellation');
    expect(html).toContain('charged');
    expect(html).toContain('Keep cancellation');
  });

  it('falls back to the billing period without a date, and omits an unknown plan', () => {
    const html = render();
    expect(html).toContain('at the end of the current billing period');
    expect(html).not.toContain('Plan:');
  });

  it('shows progress and locks the dialog while resuming', () => {
    const html = render({ saving: true });
    expect(html).toContain('Resuming…');
    expect((html.match(/disabled=""/g) || []).length).toBe(3);
  });

  it('renders nothing when closed', () => {
    expect(render({ open: false })).toBe('');
  });
});
