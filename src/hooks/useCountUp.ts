import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../utils/motion';

const DURATION_MS = 900;

/** Runs from the number shown now (0 at first) to `target`, fast at first and slower at the end. */
export function useCountUp(target: number): number {
    const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0));
    const shown = useRef(value);

    useEffect(() => {
        const from = shown.current;
        if (from === target) return;
        const duration = prefersReducedMotion() ? 0 : DURATION_MS;
        let start: number | null = null;
        let frame = requestAnimationFrame(function step(now) {
            start ??= now;
            const progress = duration === 0 ? 1 : Math.min((now - start) / duration, 1);
            shown.current = Math.round(from + (target - from) * (1 - (1 - progress) ** 4));
            setValue(shown.current);
            if (progress < 1) frame = requestAnimationFrame(step);
        });
        return () => cancelAnimationFrame(frame);
    }, [target]);

    return value;
}
