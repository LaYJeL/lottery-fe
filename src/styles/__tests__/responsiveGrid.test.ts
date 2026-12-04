import { describe, it, expect } from 'vitest';

// Application sources (tests excluded) as raw text: components and the .ts files that hold shared class constants.
const sources = import.meta.glob<string>([
    '../../**/*.{ts,tsx}',
    '!../../**/__tests__/**',
    '!../../**/*.test.{ts,tsx}',
    '!../../**/*.d.ts',
], {
    query: '?raw',
    import: 'default',
    eager: true,
});

/**
 * Class strings ('...', "..." or `...`) that make a grid with responsive column counts but no base column template.
 * Quoted strings end at the line; template literals may span lines (a long className is often wrapped).
 */
function gridsWithoutBaseColumns(source: string): string[] {
    const classStrings = source.match(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g) ?? [];
    return classStrings.filter((value) => {
        const classes = value.slice(1, -1).split(/\s+/);
        return classes.includes('grid')
            && classes.some((c) => /^(sm|md|lg|xl|2xl):grid-cols-/.test(c))
            && !classes.some((c) => /^grid-cols-/.test(c));
    });
}

/** Glob keys are relative to this file ('../classes.ts', '../../App.tsx'); report them as 'src/...' paths. */
function srcPath(globKey: string): string {
    return new URL(globKey, 'file:///src/styles/__tests__/').pathname.slice(1);
}

describe('responsive grids', () => {
    it('declare a base column template, so long unbreakable content cannot widen the page on phones', () => {
        // Without `grid-cols-1` the single mobile column is an implicit `auto` track that grows to the min-content
        // width of its items: one truncated title made the dashboard and points page 454 px wide on a 390 px phone.
        const offenders = Object.entries(sources).flatMap(([file, source]) =>
            gridsWithoutBaseColumns(source).map((cls) => `${srcPath(file)}: ${cls}`));
        expect(offenders).toEqual([]);
    });

    it('detects a grid without a base template (self-check)', () => {
        expect(gridsWithoutBaseColumns('<div className="mb-6 grid gap-4 lg:grid-cols-3">')).toHaveLength(1);
        expect(gridsWithoutBaseColumns('<div className="grid grid-cols-1 gap-4 lg:grid-cols-3">')).toEqual([]);
        expect(gridsWithoutBaseColumns('<div className={`grid gap-4 sm:grid-cols-3 ${ui.appear}`}>')).toHaveLength(1);
    });

    it('detects a grid in a multi-line template literal (self-check)', () => {
        const source = '<div\n  className={`grid gap-4\n    md:grid-cols-2 ${ui.appear}`}\n>';
        expect(gridsWithoutBaseColumns(source)).toHaveLength(1);
        expect(gridsWithoutBaseColumns(source.replace('grid gap-4', 'grid grid-cols-1 gap-4'))).toEqual([]);
    });

    it('scans .ts class constants as well as components (self-check)', () => {
        const files = Object.keys(sources).map(srcPath);
        expect(files).toContain('src/styles/classes.ts');
        expect(files).toContain('src/components/dashboard/dashboardStyles.ts');
        expect(files).toContain('src/components/dashboard/PointsDashboard.tsx');
        expect(files.filter((file) => /\.test\.|__tests__|\.d\.ts$/.test(file))).toEqual([]);
    });
});
