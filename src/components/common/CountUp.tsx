import { useCountUp } from '../../hooks/useCountUp';

interface CountUpProps {
    value: number;
    format: (value: number) => string;
}

/** A number that runs to its value when it appears and when it changes. Set `tabular-nums` on the parent. */
export function CountUp({ value, format }: CountUpProps) {
    return <>{format(useCountUp(value))}</>;
}
