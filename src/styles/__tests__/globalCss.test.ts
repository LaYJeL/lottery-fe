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

describe('index.css', () => {
    it('keeps every global rule inside a cascade layer, so Tailwind utilities can override it', () => {
        // Tailwind v4 emits utilities in @layer utilities; any unlayered rule beats every layered one regardless of
        // specificity. An unlayered `a { color: inherit }` made `text-indigo-700` on the dashboard's white CTA link
        // invisible, and `button { border: none }` removed every `border` utility from buttons.
        expect(unlayeredRules(indexCss)).toEqual([]);
    });

    it('detects an unlayered rule (self-check of the parser)', () => {
        const css = '@import "tailwindcss";\n@layer base { a { color: inherit; } }\n/* x { } */\nbutton { border: none; }';
        expect(unlayeredRules(css)).toEqual(['button']);
    });
});
