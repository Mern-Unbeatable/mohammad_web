import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import CancelSubscriptionModal from '../subscription/CancelSubscriptionModal';

const render = (props) =>
  renderToStaticMarkup(<CancelSubscriptionModal open onClose={() => {}} onConfirm={() => {}} {...props} />);

describe('CancelSubscriptionModal', () => {
  it('names the paid-through date for a cancellation at period end', () => {
    const html = render({ accessUntil: '15 Jan 2027' });
    expect(html).toContain('Cancel your subscription?');
    expect(html).toContain('15 Jan 2027');
    expect(html).toContain('won’t be charged again');
    expect(html).toContain('Keep my plan');
  });

  it('falls back to the billing period without a date', () => {
    expect(render()).toContain('until the end of the current billing period');
  });

  it('explains that past-due access is already paused', () => {
    const html = render({ pastDue: true, accessUntil: '15 Jan 2027' });
    expect(html).toContain('premium access is paused');
    expect(html).not.toContain('stays active until');
  });

  it('keeps the immediate-end warning for a trial', () => {
    const html = render({ isTrial: true });
    expect(html).toContain('End your free trial?');
    expect(html).toContain('remove access to premium features right away');
  });

  it('shows progress and locks the dialog while cancelling', () => {
    const html = render({ saving: true });
    expect(html).toContain('Cancelling…');
    expect((html.match(/disabled=""/g) || []).length).toBe(3);
  });

  it('renders nothing when closed', () => {
    expect(render({ open: false })).toBe('');
  });
});
