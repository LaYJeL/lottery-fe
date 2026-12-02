import { useEffect, useMemo, useState } from 'react';
import { useKeycloak } from '@react-keycloak/web';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LogIn, LogOut, Menu, X } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import { useAuth } from '../hooks/useAuth';
import { offerwallService } from '../api/offerwallService';
import { features } from '../config/features';
import { focusRing } from '../styles/classes';

interface NavItem {
    to: string;
    labelKey: string;
    end?: boolean;
}

// LanguageSwitcher positions itself absolutely by default; keep it in the flow here.
const LANGUAGE_SWITCHER_STYLE: React.CSSProperties = { position: 'relative', top: 'auto', right: 'auto', zIndex: 10 };

const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${focusRing} ${
        isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
    }`;

const Navbar = () => {
    const { keycloak } = useKeycloak();
    const { isAdmin } = useAuth();
    const { t } = useTranslation();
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
            className={`inline-flex items-center gap-2 rounded-xl border border-indigo-400/40 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500/20 ${focusRing}`}
        >
            <LogOut size={16} aria-hidden="true" />
            {t('navbar.logout')}
        </button>
    ) : (
        <button
            type="button"
            onClick={() => keycloak.login()}
            className={`inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-sm font-semibold text-white ${focusRing}`}
        >
            <LogIn size={16} aria-hidden="true" />
            {t('navbar.login')}
        </button>
    );

    return (
        <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-900/70 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
                <NavLink to="/" className={`mr-auto rounded-lg text-xl font-extrabold tracking-tight ${focusRing}`}>
                    <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                        {t('nav.brand')}
                    </span>
                </NavLink>

                {keycloak.authenticated && (
                    <nav aria-label={t('nav.main')} className="hidden items-center gap-1 xl:flex">
                        {items.map(item => (
                            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                                {t(item.labelKey)}
                            </NavLink>
                        ))}
                    </nav>
                )}

                <div className={keycloak.authenticated ? 'hidden items-center gap-3 sm:flex' : 'flex items-center gap-3'}>
                    <LanguageSwitcher style={LANGUAGE_SWITCHER_STYLE} />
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
                    className="border-t border-white/10 px-4 pb-4 pt-2 xl:hidden motion-safe:animate-fade-in"
                >
                    <div className="grid gap-1 sm:grid-cols-2">
                        {items.map(item => (
                            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass} onClick={closeMenu}>
                                {t(item.labelKey)}
                            </NavLink>
                        ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/10 pt-3 sm:hidden">
                        <LanguageSwitcher style={LANGUAGE_SWITCHER_STYLE} />
                        {authButton}
                    </div>
                </nav>
            )}
        </header>
    );
};

export default Navbar;
