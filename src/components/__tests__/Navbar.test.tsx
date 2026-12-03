import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const kc = vi.hoisted(() => ({
    authenticated: true,
    isAdmin: false,
    logout: vi.fn(),
    login: vi.fn(),
}));
vi.mock('@react-keycloak/web', () => ({
    useKeycloak: () => ({
        initialized: true,
        keycloak: {
            authenticated: kc.authenticated,
            tokenParsed: {},
            realmAccess: { roles: kc.isAdmin ? ['ADMIN'] : [] },
            hasRealmRole: (role: string) => role === 'ADMIN' && kc.isAdmin,
            logout: kc.logout,
            login: kc.login,
        },
    }),
}));
vi.mock('../../keycloak', () => ({ default: { authenticated: true } }));
vi.mock('../../api/offerwallService', () => ({ offerwallService: { getProviders: vi.fn() } }));

import { offerwallService } from '../../api/offerwallService';
import Navbar from '../Navbar';

const getProviders = vi.mocked(offerwallService.getProviders);

function renderNavbar() {
    return render(<MemoryRouter><Navbar /></MemoryRouter>);
}

describe('Navbar', () => {
    beforeEach(() => {
        kc.isAdmin = false;
        getProviders.mockReset().mockResolvedValue([{ provider: 'bitlabs', name: 'BitLabs' }]);
    });
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('shows the points navigation and hides legacy money links by default', async () => {
        renderNavbar();

        for (const name of ['Home', 'Offers', 'Tasks', 'Points', 'Redeem', 'Profile']) {
            expect(screen.getByRole('link', { name })).toBeInTheDocument();
        }
        expect(await screen.findByRole('link', { name: 'Surveys & Tasks' })).toHaveAttribute('href', '/offerwall');
        for (const name of ['Lotteries', 'Competitions', 'Wallet']) {
            expect(screen.queryByRole('link', { name })).not.toBeInTheDocument();
        }
        expect(screen.getByRole('button', { name: 'Logout' })).toBeInTheDocument();
    });

    it('shows the admin link only for admins', async () => {
        const { unmount } = renderNavbar();
        expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument();
        await screen.findByRole('link', { name: 'Surveys & Tasks' });
        unmount();

        kc.isAdmin = true;
        renderNavbar();
        expect(screen.getByRole('link', { name: 'Admin' })).toHaveAttribute('href', '/admin');
        await screen.findByRole('link', { name: 'Surveys & Tasks' });
    });

    it('hides the offerwall link when no provider is enabled or the call fails', async () => {
        getProviders.mockResolvedValue([]);
        const { unmount } = renderNavbar();
        await screen.findByRole('link', { name: 'Offers' });
        await Promise.resolve();
        expect(screen.queryByRole('link', { name: 'Surveys & Tasks' })).not.toBeInTheDocument();
        unmount();

        getProviders.mockRejectedValue(new Error('down'));
        renderNavbar();
        await Promise.resolve();
        expect(screen.queryByRole('link', { name: 'Surveys & Tasks' })).not.toBeInTheDocument();
    });

    it('shows legacy links when VITE_FEATURE_LEGACY_MONEY=true', async () => {
        vi.stubEnv('VITE_FEATURE_LEGACY_MONEY', 'true');
        vi.resetModules();
        const { default: LegacyNavbar } = await import('../Navbar');
        render(<MemoryRouter><LegacyNavbar /></MemoryRouter>);

        for (const name of ['Lotteries', 'Competitions', 'Wallet']) {
            expect(screen.getByRole('link', { name })).toBeInTheDocument();
        }
        await screen.findByRole('link', { name: 'Surveys & Tasks' });
    });
});
