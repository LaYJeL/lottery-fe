import { useId } from 'react';
import { Gift } from 'lucide-react';
import { filledCells, honeycomb } from '../../utils/honeycomb';
import { HexTile } from './HexTile';

interface HoneycombCardProps {
    /** Share of the reward already earned, 0…1. */
    progress: number;
    className?: string;
}

const WIDTH = 320;
const HEIGHT = 196;
const CELLS = honeycomb(WIDTH, HEIGHT, 20);

/** Cells light up in this many steps from left to right. */
const DELAYS = [
    '[--delay:0ms]', '[--delay:80ms]', '[--delay:160ms]', '[--delay:240ms]',
    '[--delay:320ms]', '[--delay:400ms]', '[--delay:480ms]', '[--delay:560ms]',
    '[--delay:640ms]', '[--delay:720ms]', '[--delay:800ms]', '[--delay:880ms]',
];

const delayOf = (position: number) => DELAYS[Math.min(Math.floor(position * DELAYS.length), DELAYS.length - 1)];

/**
 * A gift card made of honeycomb cells that turn gold as the user gets closer to it. Decorative: the amounts must be
 * next to it as text.
 */
export function HoneycombCard({ progress, className = '' }: HoneycombCardProps) {
    const goldId = useId();
    const filled = filledCells(progress, CELLS.length);
    const isFull = filled === CELLS.length;

    return (
        <div className={`relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-[#30226b] to-[#150e30] ring-1 ring-inset ring-white/10 ${className}`} aria-hidden="true">
            <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMid slice" className="block h-full w-full">
                <defs>
                    <linearGradient id={goldId} gradientUnits="userSpaceOnUse" x1="0" y1={HEIGHT} x2={WIDTH} y2="0">
                        <stop offset="0" className="[stop-color:var(--color-gold-dark)]" />
                        <stop offset="0.55" className="[stop-color:var(--color-gold)]" />
                        <stop offset="1" className="[stop-color:var(--color-gold-light)]" />
                    </linearGradient>
                </defs>
                {CELLS.map(({ path, position }, index) => (
                    <g key={path}>
                        <path d={path} className="fill-white/5 transition-[fill] duration-700 hover:fill-white/20 hover:duration-75" />
                        {index < filled && (
                            <path
                                d={path}
                                fill={`url(#${goldId})`}
                                className={`pointer-events-none origin-center [transform-box:fill-box] motion-safe:animate-cell-in ${delayOf(position)}`}
                            />
                        )}
                    </g>
                ))}
                {isFull && <rect y="-20" width="70" height={HEIGHT + 40} className="pointer-events-none fill-white/40 motion-safe:animate-shine motion-reduce:hidden" />}
            </svg>
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <HexTile tone="night" className="h-16 w-16"><Gift size={26} /></HexTile>
            </span>
        </div>
    );
}
