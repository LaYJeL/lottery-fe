interface ProgressBarProps {
    value: number;
    max: number;
    label: string;
}

// Native <progress> (implicit progressbar role) styled through its pseudo-elements, so the
// dynamic width needs no inline style; the fill animates only when motion is allowed.
const progressClass = [
    'block h-3 w-full appearance-none overflow-hidden rounded-full border-0 bg-white/10',
    '[&::-webkit-progress-bar]:bg-white/10',
    '[&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-linear-to-r',
    '[&::-webkit-progress-value]:from-indigo-500 [&::-webkit-progress-value]:to-purple-500',
    'motion-safe:[&::-webkit-progress-value]:transition-[width] motion-safe:[&::-webkit-progress-value]:duration-700',
    '[&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-indigo-500',
].join(' ');

export function ProgressBar({ value, max, label }: ProgressBarProps) {
    const safeMax = Math.max(max, 1);
    const clamped = Math.min(Math.max(value, 0), safeMax);
    return <progress className={progressClass} value={clamped} max={safeMax} aria-label={label} />;
}
