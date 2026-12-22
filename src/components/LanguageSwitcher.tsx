import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { focusRing } from '../styles/classes';

interface LanguageOption {
    code: string;
    short: string;
    label: string;
    matches: (language: string) => boolean;
}

// Russian has translations but is not offered; such a browser language shows as Ukrainian here.
const LANGUAGES: LanguageOption[] = [
    { code: 'en', short: 'EN', label: 'EN (English)', matches: language => language.startsWith('en') },
    { code: 'ua', short: 'UA', label: 'UA (Українська)', matches: language => /^(ua|uk|ru)/.test(language) },
];

interface LanguageSwitcherProps {
    /** The side of the button that the list lines up with. */
    align?: 'start' | 'end';
}

const LanguageSwitcher = ({ align = 'end' }: LanguageSwitcherProps) => {
    const { t, i18n } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const current = LANGUAGES.find(option => option.matches(i18n.language)) ?? LANGUAGES[0];

    useEffect(() => {
        if (!isOpen) return;
        const closeOutside = (event: PointerEvent) => {
            if (event.target instanceof Node && !ref.current?.contains(event.target)) setIsOpen(false);
        };
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setIsOpen(false);
        };
        document.addEventListener('pointerdown', closeOutside);
        document.addEventListener('keydown', closeOnEscape);
        return () => {
            document.removeEventListener('pointerdown', closeOutside);
            document.removeEventListener('keydown', closeOnEscape);
        };
    }, [isOpen]);

    const changeLanguage = (code: string) => {
        void i18n.changeLanguage(code);
        setIsOpen(false);
    };

    return (
        <div ref={ref} className="relative z-10">
            <button
                type="button"
                className={`dropbtn inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white ${focusRing}`}
                aria-expanded={isOpen}
                aria-label={`${t('nav.language')}: ${current.short}`}
                onClick={() => setIsOpen(open => !open)}
            >
                <Globe size={16} aria-hidden="true" />
                {current.short}
                <ChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {isOpen && (
                <div className={`absolute top-full mt-2 w-48 rounded-xl bg-slate-800 p-1 shadow-2xl shadow-black/50 ring-1 ring-inset ring-white/10 motion-safe:animate-menu-in ${align === 'end' ? 'right-0' : 'left-0'}`}>
                    {LANGUAGES.map(option => (
                        <button
                            key={option.code}
                            type="button"
                            aria-pressed={option === current}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm text-white transition-colors hover:bg-white/10 ${focusRing}`}
                            onClick={() => changeLanguage(option.code)}
                        >
                            {option.label}
                            {option === current && <Check size={16} className="text-indigo-300" aria-hidden="true" />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LanguageSwitcher;
