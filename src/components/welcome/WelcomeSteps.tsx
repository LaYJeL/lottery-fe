import { useTranslation } from 'react-i18next';
import { ClipboardList, Gift, Medal } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useInView } from '../../hooks/useInView';
import { HexTile } from '../brand/HexTile';

interface Step {
    key: 'lottery' | 'reputation' | 'competitions';
    icon: LucideIcon;
    delay: string;
}

// The translation keys keep their legacy names; the texts are about surveys, reputation and gift cards.
const STEPS: Step[] = [
    { key: 'lottery', icon: ClipboardList, delay: 'delay-0' },
    { key: 'reputation', icon: Medal, delay: 'delay-[350ms]' },
    { key: 'competitions', icon: Gift, delay: 'delay-[700ms]' },
];

/** The way from a survey to a gift card; the line between the steps is drawn when the section comes into view. */
export function WelcomeSteps() {
    const { t } = useTranslation();
    const { ref, isInView } = useInView<HTMLOListElement>();

    return (
        <ol ref={ref} className="grid grid-cols-1 gap-10 border-t border-white/10 pt-16 md:grid-cols-3 md:gap-0">
            {STEPS.map(({ key, icon: Icon, delay }, index) => (
                <li key={key} className="relative md:pr-10">
                    {index < STEPS.length - 1 && (
                        <span
                            className={`absolute left-16 right-2 top-7 hidden h-0.5 origin-left rounded-full bg-indigo-400/60 duration-700 ease-out-expo motion-safe:transition-transform md:block ${delay} ${isInView ? '' : 'motion-safe:scale-x-0'}`}
                            aria-hidden="true"
                        />
                    )}
                    <HexTile className="h-14 w-14"><Icon size={24} /></HexTile>
                    <h2 className="mt-5 text-xl font-semibold">{t(`welcome.features.${key}.title`)}</h2>
                    <p className="mt-2 max-w-sm leading-relaxed text-slate-300">{t(`welcome.features.${key}.description`)}</p>
                </li>
            ))}
        </ol>
    );
}
