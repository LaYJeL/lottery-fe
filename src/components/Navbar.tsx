import { useEffect, useMemo, useState } from 'react';
import { useKeycloak } from '@react-keycloak/web';
import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LogIn, LogOut, Menu, X } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import { BrandMark } from './brand/BrandMark';
import { SlidingMarker } from './common/SlidingMarker';
import { useAuth } from '../hooks/useAuth';
import { offerwallService } from '../api/offerwallService';
import { features } from '../config/features';
import { focusRing, ui } from '../styles/classes';

interface NavItem {
    to: string;
    labelKey: string;
    end?: boolean;
}

const linkBase = ({ isActive }: { isActive: boolean }) =>
    `rounded-xl px-3 font-medium transition-colors ${focusRing} ${isActive ? 'text-white' : 'text-slate-300 hover:text-white'}`;

/** The active item gets its background from the sliding marker. */
const linkClass = (state: { isActive: boolean }) => `relative py-2 text-sm ${linkBase(state)}`;

const menuLinkClass = (state: { isActive: boolean }) => `py-3 ${linkBase(state)} ${state.isActive ? 'bg-white/10' : ''}`;

const Navbar = () => {
    const { keycloak } = useKeycloak();
    const { isAdmin } = useAuth();
    const { t } = useTranslation();
    const { pathname } = useLocation();
    const [hasOfferwall, setHasOfferwall] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    // Offerwall link only when at least one provider is enabled; hidden on error (spec 11.6).
    useEffect(() => {
        let cancelled = false;
        offerwallService.getProviders()
            .then(providers => { if (!cancelled) setHasOfferwall(providers.length > 0); })
            .catch(() => { if (!cancelled) setHasOfferwall(false); });
        return () => { cancelled = true; };
    }, []);

    const items = useMemo<NavItem[]>(() => [
        { to: '/', labelKey: 'nav.home', end: true },
        { to: '/offers', labelKey: 'nav.offers' },
        ...(hasOfferwall ? [{ to: '/offerwall', labelKey: 'nav.offerwall' }] : []),
        { to: '/tasks', labelKey: 'nav.tasks' },
        { to: '/points', labelKey: 'nav.points' },
        { to: '/redeem', labelKey: 'nav.redeem' },
        ...(features.legacyMoney ? [
            { to: '/lotteries', labelKey: 'nav.lotteries' },
            { to: '/competitions', labelKey: 'nav.competitions' },
            { to: '/wallet', labelKey: 'nav.wallet' },
        ] : []),
        { to: '/profile', labelKey: 'nav.profile' },
        ...(isAdmin ? [{ to: '/admin', labelKey: 'nav.admin' }] : []),
    ], [hasOfferwall, isAdmin]);

    const closeMenu = () => setMenuOpen(false);

    const authButton = keycloak.authenticated ? (
        <button
            type="button"
            onClick={() => keycloak.logout({ redirectUri: window.location.origin + '/login' })}
            className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white ${focusRing}`}
        >
            <LogOut size={16} aria-hidden="true" />
            {t('navbar.logout')}
        </button>
    ) : (
        <button
            type="button"
            onClick={() => keycloak.login()}
            className={`${ui.primaryLink} text-sm`}
        >
            <LogIn size={16} aria-hidden="true" />
            {t('navbar.login')}
        </button>
    );

    return (
        <header className="sticky top-0 z-50 border-b border-white/5 bg-[#160f2e]/85 backdrop-blur-lg">
            <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
                <NavLink to="/" className={`group mr-auto inline-flex items-center gap-2.5 rounded-lg font-display text-lg font-semibold tracking-tight text-white ${focusRing}`}>
                    <BrandMark className="h-8 w-8" />
                    {t('nav.brand')}
                </NavLink>

                {keycloak.authenticated && (
                    <nav aria-label={t('nav.main')} className="relative hidden items-center xl:flex">
                        <SlidingMarker activeKey={pathname} className="inset-y-0 rounded-xl bg-white/10" />
                        {items.map(item => (
                            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                                {t(item.labelKey)}
                            </NavLink>
                        ))}
                    </nav>
                )}

                <div className={keycloak.authenticated ? 'hidden items-center gap-1 sm:flex' : 'flex items-center gap-2'}>
                    <LanguageSwitcher />
                    {authButton}
                </div>

                {keycloak.authenticated && (
                    <button
                        type="button"
                        className={`rounded-lg p-2 text-slate-200 hover:bg-white/10 xl:hidden ${focusRing}`}
                        aria-label={t('nav.menu')}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-nav"
                        onClick={() => setMenuOpen(open => !open)}
                    >
                        {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
                    </button>
                )}
            </div>

            {keycloak.authenticated && menuOpen && (
                <nav
                    id="mobile-nav"
                    aria-label={t('nav.main')}
                    className="border-t border-white/5 px-4 pb-4 pt-2 xl:hidden motion-safe:animate-menu-in"
                >
                    <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                        {items.map(item => (
                            <NavLink key={item.to} to={item.to} end={item.end} className={menuLinkClass} onClick={closeMenu}>
                                {t(item.labelKey)}
                            </NavLink>
                        ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/10 pt-3 sm:hidden">
                        <LanguageSwitcher align="start" />
                        {authButton}
                    </div>
                </nav>
            )}
        </header>
    );
};

export default Navbar;
