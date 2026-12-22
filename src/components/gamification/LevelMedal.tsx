import { useId } from 'react';
import type { UserLevel } from '../../types/gamification';
import { levelRank } from '../../utils/gamification';
import { chevronPath, HEXAGON_PATH } from '../brand/hexagon';

interface LevelMedalProps {
    level: UserLevel;
    /** Size and extra classes, e.g. `h-10 w-10`. */
    className: string;
    /** Not reached yet: an empty outline instead of metal. */
    isLocked?: boolean;
    /** Lands with a light passing over the metal; for the level the user has now. */
    isAnimated?: boolean;
}

interface Metal {
    light: string;
    base: string;
    dark: string;
}

const METALS: Record<UserLevel, Metal> = {
    BRONZE: { light: '[stop-color:var(--color-bronze-light)]', base: '[stop-color:var(--color-bronze)]', dark: 'stroke-bronze-dark' },
    SILVER: { light: '[stop-color:var(--color-silver-light)]', base: '[stop-color:var(--color-silver)]', dark: 'stroke-silver-dark' },
    GOLD: { light: '[stop-color:var(--color-gold-light)]', base: '[stop-color:var(--color-gold)]', dark: 'stroke-gold-dark' },
};

/** Chevron tops: one for bronze, two for silver, three for gold, so the level is readable without colour. */
const CHEVRONS = [[22], [18, 26], [14, 22, 30]];

/** Medal of a level. Decorative: the level name must be next to it as text. */
export function LevelMedal({ level, className, isLocked = false, isAnimated = false }: LevelMedalProps) {
    const gradientId = useId();
    const clipId = useId();
    const metal = METALS[level];
    return (
        <svg viewBox="0 0 48 48" className={`${className} ${isAnimated ? 'motion-safe:animate-medal-in' : ''}`} aria-hidden="true">
            {!isLocked && (
                <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" className={metal.light} />
                        <stop offset="0.55" className={metal.base} />
                        <stop offset="1" className={metal.light} />
                    </linearGradient>
                    <clipPath id={clipId}><path d={HEXAGON_PATH} /></clipPath>
                </defs>
            )}
            <path
                d={HEXAGON_PATH}
                strokeWidth="2"
                strokeLinejoin="round"
                fill={isLocked ? undefined : `url(#${gradientId})`}
                className={isLocked ? 'fill-slate-800 stroke-slate-600' : metal.dark}
            />
            <g fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className={isLocked ? 'stroke-slate-600' : metal.dark}>
                {CHEVRONS[levelRank(level)].map(top => <path key={top} d={chevronPath(top)} />)}
            </g>
            {isAnimated && !isLocked && (
                <g clipPath={`url(#${clipId})`} className="motion-reduce:hidden">
                    <rect y="-4" width="12" height="56" className="fill-white/60 motion-safe:animate-glint" />
                </g>
            )}
        </svg>
    );
}
