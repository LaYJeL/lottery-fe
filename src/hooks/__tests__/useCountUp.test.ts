import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useCountUp } from '../useCountUp';

const setReducedMotion = (matches: boolean) =>
    vi.spyOn(window, 'matchMedia').mockImplementation(query => ({ matches, media: query }) as MediaQueryList);

describe('useCountUp', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('runs from zero to the value and then from the old value to a new one', () => {
        setReducedMotion(false);
        const { result, rerender } = renderHook(({ target }) => useCountUp(target), { initialProps: { target: 5000 } });
        expect(result.current).toBe(0);

        act(() => { vi.advanceTimersByTime(300); });
        expect(result.current).toBeGreaterThan(0);
        expect(result.current).toBeLessThan(5000);
        act(() => { vi.advanceTimersByTime(1000); });
        expect(result.current).toBe(5000);

        rerender({ target: 4000 });
        act(() => { vi.advanceTimersByTime(100); });
        expect(result.current).toBeGreaterThan(4000);
        act(() => { vi.advanceTimersByTime(1000); });
        expect(result.current).toBe(4000);
    });

    it('shows the value at once with reduced motion', () => {
        setReducedMotion(true);
        const { result } = renderHook(() => useCountUp(5000));
        expect(result.current).toBe(5000);
    });
});
