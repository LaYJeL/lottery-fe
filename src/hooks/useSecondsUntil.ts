import { useEffect, useState } from 'react';

const secondsUntil = (deadline: number) => Math.max(0, Math.ceil((deadline - Date.now()) / 1000));

/** Whole seconds left until `deadline` (ms), updated every second. Remount (`key`) for a new deadline. */
export function useSecondsUntil(deadline: number): number {
    const [left, setLeft] = useState(() => secondsUntil(deadline));

    useEffect(() => {
        const timer = setInterval(() => {
            const seconds = secondsUntil(deadline);
            setLeft(seconds);
            if (seconds === 0) clearInterval(timer);
        }, 1000);
        return () => clearInterval(timer);
    }, [deadline]);

    return left;
}
