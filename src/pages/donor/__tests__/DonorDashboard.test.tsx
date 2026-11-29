import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { DonorDashboard } from '../DonorDashboard';

vi.mock('../../../components', () => ({
  MapView: ({ initialPopup }: { initialPopup?: boolean }) => (
    <div data-testid="map-view" data-initial-popup={String(initialPopup ?? true)}>
      Map placeholder
    </div>
  ),
  getCityCoords: () => [0, 0],
}));

describe('DonorDashboard', () => {
  it('renders the donor summary and map without home activity or SmartMatch panels', () => {
    const markup = renderToStaticMarkup(
      <DonorDashboard
        user={{
          id: 'donor-1',
          businessName: 'Sample Donor',
          city: 'Makati',
          barangay: 'Poblacion',
          verificationStatus: 'Verified',
        }}
        donations={[]}
        organizations={[]}
        onPostDonation={() => {}}
        onOpenImpact={() => {}}
      />
    );

    expect(markup).toContain('Post Surplus Food Donation');
    expect(markup).toMatch(/<p[^>]*>Total Posted<\/p><p[^>]*>0<\/p>/);
    expect(markup).toContain('data-testid="map-view"');
    expect(markup).toContain('data-initial-popup="false"');
    expect(markup).not.toContain('Recent Donation Activities');
    expect(markup).not.toContain('SmartMatch Ready for Assorted Bread');
  });
});
