import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const state = vi.hoisted(() => ({ isAdmin: false }));
vi.mock('@react-keycloak/web', () => ({
    useKeycloak: () => ({
        initialized: true,
        keycloak: {
            authenticated: true,
            tokenParsed: {},
            realmAccess: { roles: [] },
            hasRealmRole: (role: string) => role === 'ADMIN' && state.isAdmin,
        },
    }),
}));

import AdminRoute from '../AdminRoute';

const renderAt = (path: string) => render(
    <MemoryRouter initialEntries={[path]}>
        <Routes>
            <Route path="/" element={<p>Home page</p>} />
            <Route path="/admin/redemptions" element={<AdminRoute><p>Admin content</p></AdminRoute>} />
        </Routes>
    </MemoryRouter>,
);

describe('AdminRoute', () => {
    beforeEach(() => {
        state.isAdmin = false;
    });

    it('redirects non-admins to the home page', () => {
        renderAt('/admin/redemptions');
        expect(screen.getByText('Home page')).toBeInTheDocument();
        expect(screen.queryByText('Admin content')).not.toBeInTheDocument();
    });

    it('renders the page for admins', () => {
        state.isAdmin = true;
        renderAt('/admin/redemptions');
        expect(screen.getByText('Admin content')).toBeInTheDocument();
    });
});
