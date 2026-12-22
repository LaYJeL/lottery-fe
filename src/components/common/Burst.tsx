interface BurstProps {
    /** Colour and reach of the sparks, e.g. `text-amber-300 [--reach:40px]`. */
    className: string;
}

const DIRECTIONS = [
    '[--a:0deg]', '[--a:36deg]', '[--a:72deg]', '[--a:108deg]', '[--a:144deg]',
    '[--a:180deg]', '[--a:216deg]', '[--a:252deg]', '[--a:288deg]', '[--a:324deg]',
];

/** Sparks (invisible until they start) that fly once from the middle of a `relative` parent, in answer to something the user has just achieved. */
export function Burst({ className }: BurstProps) {
    return (
        <span className={`pointer-events-none absolute inset-0 flex items-center justify-center motion-reduce:hidden ${className}`} aria-hidden="true">
            {DIRECTIONS.map(direction => (
                <span key={direction} className={`absolute h-1.5 w-1.5 rounded-full bg-current opacity-0 motion-safe:animate-spark ${direction}`} />
            ))}
        </span>
    );
}
