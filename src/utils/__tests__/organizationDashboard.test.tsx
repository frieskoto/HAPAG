import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { OrganizationDashboard } from '../../pages/organization/OrganizationDashboard';
import { INITIAL_DONATIONS, INITIAL_USERS } from '../../data/fixtures';

vi.mock('../../components', () => ({ MapView: () => <div>Map</div>, getCityCoords: () => [121.0244, 14.5547] }));

describe('organization dashboard capacity', () => {
  it('shows capacity remaining after reservations and an entry into discovery', () => {
    const org = { ...INITIAL_USERS.find((user) => user.role === 'organization')!, id: 'org', currentLoad: 20, maxCapacity: 100 };
    const donation = { ...INITIAL_DONATIONS[0], id: 'reserved', matchedOrgId: org.id, status: 'Accepted', quantity: 45, estimatedServings: 45 };
    const markup = renderToStaticMarkup(<OrganizationDashboard org={org} donations={[donation]} onOpenNeeds={() => {}} onOpenSmartMatch={() => {}} onOpenDiscover={() => {}} onViewDonation={() => {}} />);
    expect(markup).toContain('35 estimated servings');
    expect(markup).toMatch(/<button[^>]*>Browse all donations<\/button>/);
  });
});
