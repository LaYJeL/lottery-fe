interface TickProps {
    size?: number;
    /** Drawn in front of the user, for something that has just been done. */
    isAnimated?: boolean;
}

/** Decorative check mark. */
export function Tick({ size = 18, isAnimated = false }: TickProps) {
    return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5 10 17.5 19.5 7" strokeDasharray="24" className={isAnimated ? 'motion-safe:animate-tick' : ''} />
        </svg>
    );
}
