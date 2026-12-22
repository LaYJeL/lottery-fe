import { describe, it, expect, vi, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import { SlidingMarker } from '../SlidingMarker';

const LAYOUT: Record<string, { left: number; width: number }> = { a: { left: 4, width: 80 }, b: { left: 90, width: 120 } };

function Tabs({ active }: { active: string }) {
    return (
        <div>
            <SlidingMarker activeKey={active} className="marker" />
            {Object.keys(LAYOUT).map(id => <button key={id} id={id} aria-pressed={id === active}>{id}</button>)}
        </div>
    );
}

describe('SlidingMarker', () => {
    afterEach(() => { vi.restoreAllMocks(); });

    it('takes the place and the width of the active item', () => {
        vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) { return LAYOUT[this.id]?.left ?? 0; });
        vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) { return LAYOUT[this.id]?.width ?? 0; });
        const { container, rerender } = render(<Tabs active="a" />);
        const marker = container.querySelector<HTMLElement>('.marker');
        expect(marker?.style.width).toBe('80px');
        expect(marker?.style.transform).toBe('translateX(4px)');

        rerender(<Tabs active="b" />);
        expect(marker?.style.width).toBe('120px');
        expect(marker?.style.transform).toBe('translateX(90px)');
    });
});
