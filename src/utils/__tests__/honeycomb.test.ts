import { describe, it, expect } from 'vitest';
import { filledCells, honeycomb } from '../honeycomb';

describe('honeycomb', () => {
    it('covers the area with unique cells ordered from left to right', () => {
        const cells = honeycomb(320, 196, 20);
        expect(cells.length).toBeGreaterThan(50);
        expect(new Set(cells.map(cell => cell.path)).size).toBe(cells.length);
        const positions = cells.map(cell => cell.position);
        expect(positions).toEqual([...positions].sort((a, b) => a - b));
        expect(positions[0]).toBe(0);
        expect(positions[positions.length - 1]).toBe(1);
    });
});

describe('filledCells', () => {
    it.each([
        ['nothing earned', 0, 0],
        ['a debt', -0.2, 0],
        ['the first points', 0.0001, 1],
        ['half of the way', 0.5, 35],
        ['one point short', 0.9999, 69],
        ['the full amount', 1, 70],
        ['more than needed', 3, 70],
    ])('%s', (_name, progress, expected) => {
        expect(filledCells(progress, 70)).toBe(expected);
    });
});
