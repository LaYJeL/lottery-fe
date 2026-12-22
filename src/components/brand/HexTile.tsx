import type { ReactNode } from 'react';
import { HEXAGON_PATH } from './hexagon';

export type HexTone = 'brand' | 'success' | 'warning' | 'neutral' | 'streak' | 'today' | 'night';

interface HexTileProps {
    tone?: HexTone;
    /** Size and extra classes, e.g. `h-11 w-11`. */
    className?: string;
    children: ReactNode;
}

const TONES: Record<HexTone, { shape: string; icon: string }> = {
    brand: { shape: 'fill-indigo-500/25', icon: 'text-indigo-200' },
    success: { shape: 'fill-green-500/20', icon: 'text-green-300' },
    warning: { shape: 'fill-yellow-500/20', icon: 'text-yellow-300' },
    neutral: { shape: 'fill-white/10', icon: 'text-slate-300' },
    streak: { shape: 'fill-amber-400', icon: 'text-orange-950' },
    night: { shape: 'fill-[#1a1238]', icon: 'text-gold-light' },
    today: { shape: 'fill-amber-400/10 stroke-amber-400/70', icon: 'text-amber-200' },
};

/** Decorative icon in a hexagon. */
export function HexTile({ tone = 'brand', className = 'h-11 w-11', children }: HexTileProps) {
    const { shape, icon } = TONES[tone];
    return (
        <span className={`relative inline-flex shrink-0 items-center justify-center ${icon} ${className}`} aria-hidden="true">
            <svg viewBox="0 0 48 48" className={`absolute inset-0 h-full w-full transition-colors duration-300 ${shape}`}>
                <path d={HEXAGON_PATH} strokeWidth="2" strokeLinejoin="round" />
            </svg>
            <span className="relative">{children}</span>
        </span>
    );
}
