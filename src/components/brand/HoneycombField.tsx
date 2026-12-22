import { honeycomb } from '../../utils/honeycomb';

interface HoneycombFieldProps {
    className?: string;
}

const WIDTH = 320;
const HEIGHT = 140;
const CELLS = honeycomb(WIDTH, HEIGHT, 20);

/** The hover wave runs over the cells in this many steps from left to right. */
const DELAYS = [
    'group-hover:delay-0', 'group-hover:delay-[60ms]', 'group-hover:delay-[120ms]', 'group-hover:delay-[180ms]',
    'group-hover:delay-[240ms]', 'group-hover:delay-[300ms]', 'group-hover:delay-[360ms]', 'group-hover:delay-[420ms]',
];
const TONES = ['fill-indigo-400/10', 'fill-indigo-400/20', 'fill-indigo-400/15'];

const delayOf = (position: number) => DELAYS[Math.min(Math.floor(position * DELAYS.length), DELAYS.length - 1)];

/** Decorative honeycomb that lights up from left to right when the surrounding `group` is hovered. */
export function HoneycombField({ className = '' }: HoneycombFieldProps) {
    return (
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMid slice" className={`block ${className}`} aria-hidden="true">
            {CELLS.map(({ path, position }, index) => (
                <path
                    key={path}
                    d={path}
                    className={`${TONES[index % TONES.length]} transition-[fill] duration-500 group-hover:fill-indigo-400/45 motion-reduce:transition-none ${delayOf(position)}`}
                />
            ))}
        </svg>
    );
}
