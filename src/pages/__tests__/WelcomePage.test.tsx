import { describe, it, expect, vi, afterEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import i18n from '../../i18n';

const login = vi.hoisted(() => vi.fn());
vi.mock('@react-keycloak/web', () => ({ useKeycloak: () => ({ keycloak: { authenticated: false, login }, initialized: true }) }));

import WelcomePage from '../WelcomePage';

describe('WelcomePage', () => {
    afterEach(() => act(async () => { await i18n.changeLanguage('en'); }));

    it('explains the service and starts the sign-in', async () => {
        const user = userEvent.setup();
        render(<WelcomePage />);
        expect(screen.getByRole('heading', { level: 1, name: 'Points for surveys, gift cards for points' })).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Get Started' }));
        expect(login).toHaveBeenCalledTimes(1);
    });

    it('switches the texts and the page language to Ukrainian', async () => {
        const user = userEvent.setup();
        render(<WelcomePage />);
        await user.click(screen.getByRole('button', { name: 'Language: EN' }));
        await user.click(screen.getByRole('button', { name: /Українська/ }));
        expect(await screen.findByRole('button', { name: 'Почати' })).toBeInTheDocument();
        expect(document.documentElement.lang).toBe('uk');
        expect(screen.queryByRole('button', { name: /English/ })).not.toBeInTheDocument();
    });
});
