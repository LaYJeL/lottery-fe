import { useLayoutEffect, useRef } from 'react';

interface SlidingMarkerProps {
    /** Changes when another item becomes active. */
    activeKey: string;
    className: string;
}

/**
 * Background of the active item of a menu or a tab group: it slides to the item marked with `aria-current="page"` or
 * `aria-pressed="true"` inside its `relative` parent.
 */
export function SlidingMarker({ activeKey, className }: SlidingMarkerProps) {
    const ref = useRef<HTMLSpanElement>(null);

    useLayoutEffect(() => {
        const marker = ref.current;
        const parent = marker?.parentElement;
        if (!marker || !parent) return;

        const place = () => {
            const active = parent.querySelector<HTMLElement>('[aria-current="page"], [aria-pressed="true"]');
            // Nothing to slide from: appear in place.
            const isFirst = !marker.offsetWidth;
            if (isFirst) marker.style.transitionDuration = '0s';
            marker.style.width = `${active?.offsetWidth ?? 0}px`;
            if (active) marker.style.transform = `translateX(${active.offsetLeft}px)`;
            if (isFirst) {
                void marker.offsetWidth;
                marker.style.transitionDuration = '';
            }
        };
        place();
        const observer = new ResizeObserver(place);
        observer.observe(parent);
        return () => observer.disconnect();
    }, [activeKey]);

    return (
        <span
            ref={ref}
            aria-hidden="true"
            className={`pointer-events-none absolute left-0 duration-300 ease-out-expo motion-safe:transition-[transform,width] ${className}`}
        />
    );
}
