import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import ProfileCard from '../components/left-sidebar/ProfileCard';
import TrialCard from '../components/left-sidebar/TrialCard';
import QuickLinksCard from '../components/left-sidebar/QuickLinksCard';
import ActivePlanCard from '../components/left-sidebar/ActivePlanCard';

const render = (node) => renderToStaticMarkup(<MemoryRouter>{node}</MemoryRouter>);

describe('left sidebar cards', () => {
  it('shows a loading profile card without a user', () => {
    expect(render(<ProfileCard user={null} />)).toContain('Loading profile…');
  });

  it('shows an error with retry when the profile failed to load', () => {
    const html = render(<ProfileCard user={null} error="Network Error" onRetry={() => {}} />);
    expect(html).not.toContain('Loading profile…');
    expect(html).toContain('Couldn&#x27;t load your profile.');
    expect(html).toContain('Try again');
  });

  it('renders the profile card', () => {
    const html = render(
      <ProfileCard
        user={{ id: 'u1', name: 'Ana Lee', initials: 'AL', title: 'Chemist', company: 'Lab', connections: 7 }}
      />,
    );
    expect(html).toContain('Ana Lee');
    expect(html).toContain('Chemist');
    expect(html).toContain('href="/profile"');
    expect(html).toContain('>7<');
  });

  it('renders trial and upgrade cards', () => {
    const trial = render(
      <TrialCard user={{ membershipStatus: 'trial', trialDaysTotal: 365, trialDaysLeft: 300 }} />,
    );
    expect(trial).toContain('Free for 1 Year');
    expect(trial).toContain('300 days left');
    expect(trial).toContain('href="/subscription"');

    const expired = render(<TrialCard user={{ membershipStatus: 'expired' }} />);
    expect(expired).toContain('Your membership has expired.');

    expect(render(<TrialCard user={{ membershipStatus: 'active', isActive: true }} />)).toBe('');
  });

  it('renders quick links', () => {
    const html = render(<QuickLinksCard />);
    expect(html).toContain('href="/marketplace/create"');
    expect(html).toContain('Post a job');
    expect(html).toContain('Grow your network');
  });

  it('shows the active plan banner for a live paid membership', () => {
    const html = render(
      <ActivePlanCard
        user={{
          membershipStatus: 'premium',
          isActive: true,
          subscription: {
            plan: 'MONTHLY',
            planCode: 'MEMBER_MONTHLY',
            status: 'Active',
            statusKey: 'ACTIVE',
            billingCycle: 'Monthly',
          },
        }}
      />,
    );
    expect(html).toContain('Lab Unity Basic');
    expect(html).toContain('Monthly membership');
    expect(html).toContain('href="/subscription"');
    expect(render(<ActivePlanCard user={{ membershipStatus: 'trial', isActive: true }} />)).toBe(
      '',
    );
  });
});
