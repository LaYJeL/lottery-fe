import { chevronPath, HEXAGON_PATH } from './hexagon';

interface BrandMarkProps {
    /** Size and extra classes, e.g. `h-8 w-8`. */
    className: string;
}

/** The LuckyPlay sign: a hexagon with two rising chevrons. Decorative: the name must be next to it as text. */
export function BrandMark({ className }: BrandMarkProps) {
    return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
            <path d={HEXAGON_PATH} strokeWidth="4" strokeLinejoin="round" className="fill-indigo-600 stroke-indigo-600" />
            <g fill="none" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
                <path d={chevronPath(17)} className="stroke-white transition-transform duration-300 ease-out-expo motion-safe:group-hover:-translate-y-1" />
                <path d={chevronPath(26)} className="stroke-indigo-300" />
            </g>
        </svg>
    );
}
