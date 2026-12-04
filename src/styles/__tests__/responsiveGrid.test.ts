import { describe, it, expect } from 'vitest';

// Application sources (tests excluded) as raw text.
const sources = import.meta.glob<string>(['../../**/*.tsx', '!../../**/__tests__/**', '!../../**/*.test.tsx'], {
    query: '?raw',
    import: 'default',
    eager: true,
});

/** Class strings ('...', "..." or `...`) that make a grid with responsive column counts but no base column template. */
function gridsWithoutBaseColumns(source: string): string[] {
    const classStrings = source.match(/(["'`])(?:(?!\1)[^\\\n]|\\.)*\1/g) ?? [];
    return classStrings.filter((value) => {
        const classes = value.slice(1, -1).split(/\s+/);
        return classes.includes('grid')
            && classes.some((c) => /^(sm|md|lg|xl|2xl):grid-cols-/.test(c))
            && !classes.some((c) => /^grid-cols-/.test(c));
    });
}

describe('responsive grids', () => {
    it('declare a base column template, so long unbreakable content cannot widen the page on phones', () => {
        // Without `grid-cols-1` the single mobile column is an implicit `auto` track that grows to the min-content
        // width of its items: one truncated title made the dashboard and points page 454 px wide on a 390 px phone.
        const offenders = Object.entries(sources).flatMap(([file, source]) =>
            gridsWithoutBaseColumns(source).map((cls) => `${file.replace('../../', 'src/')}: ${cls}`));
        expect(offenders).toEqual([]);
    });

    it('detects a grid without a base template (self-check)', () => {
        expect(gridsWithoutBaseColumns('<div className="mb-6 grid gap-4 lg:grid-cols-3">')).toHaveLength(1);
        expect(gridsWithoutBaseColumns('<div className="grid grid-cols-1 gap-4 lg:grid-cols-3">')).toEqual([]);
        expect(gridsWithoutBaseColumns('<div className={`grid gap-4 sm:grid-cols-3 ${ui.appear}`}>')).toHaveLength(1);
    });
});
