import { useEffect, useRef, useState, type RefObject } from 'react';

export interface UseInViewReturn<T extends HTMLElement> {
    ref: RefObject<T | null>;
    /** Turns `true` once a third of the element has been on the screen and stays so. */
    isInView: boolean;
}

export function useInView<T extends HTMLElement>(): UseInViewReturn<T> {
    const ref = useRef<T>(null);
    const [isInView, setIsInView] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element || isInView) return;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) setIsInView(true);
        }, { threshold: 0.33 });
        observer.observe(element);
        return () => observer.disconnect();
    }, [isInView]);

    return { ref, isInView };
}
