import { useFillIn } from '../../hooks/useFillIn';

export type ProgressTone = 'brand' | 'silver' | 'gold' | 'streak';

interface ProgressBarProps {
    value: number;
    max: number;
    label: string;
    /** `silver` and `gold` run from the previous level's metal to that one. */
    tone?: ProgressTone;
    size?: 'sm' | 'md';
}

// Native <progress> (implicit progressbar role) styled through its pseudo-elements, so the
// dynamic width needs no inline style; the fill animates only when motion is allowed.
const baseClass = [
    'block w-full appearance-none overflow-hidden rounded-full border-0 bg-white/10',
    '[&::-webkit-progress-bar]:bg-white/10',
    '[&::-webkit-progress-value]:rounded-full',
    'motion-safe:[&::-webkit-progress-value]:transition-[width] motion-safe:[&::-webkit-progress-value]:duration-1000 motion-safe:[&::-webkit-progress-value]:ease-out-expo',
    '[&::-moz-progress-bar]:rounded-full',
].join(' ');

const TONES: Record<ProgressTone, string> = {
    brand: '[&::-webkit-progress-value]:bg-indigo-400 [&::-moz-progress-bar]:bg-indigo-400',
    silver: '[&::-webkit-progress-value]:bg-linear-to-r [&::-webkit-progress-value]:from-bronze [&::-webkit-progress-value]:to-silver [&::-moz-progress-bar]:bg-silver',
    gold: '[&::-webkit-progress-value]:bg-linear-to-r [&::-webkit-progress-value]:from-silver [&::-webkit-progress-value]:to-gold [&::-moz-progress-bar]:bg-gold',
    streak: '[&::-webkit-progress-value]:bg-linear-to-r [&::-webkit-progress-value]:from-orange-500 [&::-webkit-progress-value]:to-amber-400 [&::-moz-progress-bar]:bg-orange-500',
};

const SIZES = { sm: 'h-1.5', md: 'h-2.5' } as const;

export function ProgressBar({ value, max, label, tone = 'brand', size = 'md' }: ProgressBarProps) {
    const safeMax = Math.max(max, 1);
    const shown = useFillIn(Math.min(Math.max(value, 0), safeMax));
    return <progress className={`${baseClass} ${TONES[tone]} ${SIZES[size]}`} value={shown} max={safeMax} aria-label={label} />;
}
