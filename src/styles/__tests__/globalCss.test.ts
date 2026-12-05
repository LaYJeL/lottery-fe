import { describe, it, expect } from 'vitest';
import indexCss from '../../index.css?raw';

/**
 * Selector preludes of the style rules that sit outside every at-rule block (`@layer`, `@theme`, `@media`, ...).
 * Comments are removed first; `@import ...;` statements are skipped.
 */
function unlayeredRules(css: string): string[] {
    const source = css.replace(/\/\*[\s\S]*?\*\//g, '');
    const rules: string[] = [];
    let depth = 0;
    let prelude = '';
    let topLevelIsRule = false;
    for (const ch of source) {
        if (depth === 0) {
            if (ch === '{') {
                topLevelIsRule = !prelude.trim().startsWith('@');
                if (topLevelIsRule) rules.push(prelude.trim());
                prelude = '';
                depth = 1;
            } else if (ch === ';') {
                prelude = '';
            } else {
                prelude += ch;
            }
        } else if (ch === '{') {
            depth += 1;
        } else if (ch === '}') {
            depth -= 1;
        }
    }
    return rules;
}

/** Declarations of every rule (at any depth) whose selector list contains `selector`, e.g. `height: 100%`. */
function declarationsFor(css: string, selector: string): string[] {
    const source = css.replace(/\/\*[\s\S]*?\*\//g, '');
    const declarations: string[] = [];
    for (const match of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        const selectors = match[1].split(',').map((part) => part.trim());
        if (selectors.includes(selector)) {
            declarations.push(...match[2].split(';').map((part) => part.trim()).filter(Boolean));
        }
    }
    return declarations;
}

describe('index.css', () => {
    it('keeps every global rule inside a cascade layer, so Tailwind utilities can override it', () => {
        // Tailwind v4 emits utilities in @layer utilities; any unlayered rule beats every layered one regardless of
        // specificity. An unlayered `a { color: inherit }` made `text-indigo-700` on the dashboard's white CTA link
        // invisible, and `button { border: none }` removed every `border` utility from buttons.
        expect(unlayeredRules(indexCss)).toEqual([]);
    });

    it('lets the root element grow with the page, so the body background is not tiled below the first screen', () => {
        // The body background is painted on the canvas but sized to the root element. With `html { height: 100% }`
        // the gradient was one viewport high and repeated, leaving a hard seam on every page longer than the screen.
        const fixedHeights = declarationsFor(indexCss, 'html').filter((declaration) => /^height\s*:/.test(declaration));
        expect(fixedHeights).toEqual([]);
        expect(declarationsFor(indexCss, 'html')).toContain('min-height: 100%');
    });

    it('detects an unlayered rule (self-check of the parser)', () => {
        const css = '@import "tailwindcss";\n@layer base { a { color: inherit; } }\n/* x { } */\nbutton { border: none; }';
        expect(unlayeredRules(css)).toEqual(['button']);
    });
});
