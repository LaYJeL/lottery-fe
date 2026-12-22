import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('../../../keycloak', () => ({ default: { authenticated: true } }));
vi.mock('../../../api/gamificationService', () => ({ gamificationService: { getSummary: vi.fn(), checkIn: vi.fn() } }));

import { ProfileStats } from '../ProfileStats';
import { gamificationService } from '../../../api/gamificationService';
import { aGamificationSummary, aUserProfile } from '../../../test/builders';

describe('ProfileStats (legacy money off)', () => {
    beforeEach(() => {
        vi.mocked(gamificationService.getSummary).mockResolvedValue(aGamificationSummary());
    });

    it('shows the points level instead of the legacy reputation tier', async () => {
        render(<ProfileStats user={aUserProfile({ accountLevel: 'Diamond' })} />);
        expect(await screen.findByRole('heading', { name: 'Silver level' })).toBeInTheDocument();
        expect(screen.queryByText('Diamond')).not.toBeInTheDocument();
        expect(screen.queryByText('Account Level')).not.toBeInTheDocument();
    });
});
