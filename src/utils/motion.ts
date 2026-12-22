/** For animations driven by scripts; styles use the `motion-safe:` variant instead. */
export function prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
