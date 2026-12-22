import { useEffect, useState } from 'react';

/**
 * Returns 0 on the first paint and `target` right after it, so a progress bar with a CSS width transition fills up when
 * it appears. Without the transition (reduced motion) the bar simply shows the target.
 */
export function useFillIn(target: number): number {
    const [value, setValue] = useState(0);

    useEffect(() => {
        const frame = requestAnimationFrame(() => setValue(target));
        return () => cancelAnimationFrame(frame);
    }, [target]);

    return value;
}
