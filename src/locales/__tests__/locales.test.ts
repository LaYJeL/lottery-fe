import { describe, it, expect } from 'vitest';
import en from '../en.json';
import ru from '../ru.json';
import ua from '../ua.json';

type Json = { [key: string]: Json | string };

const flattenKeys = (node: Json, prefix = ''): string[] =>
    Object.entries(node).flatMap(([key, value]) =>
        typeof value === 'object' ? flattenKeys(value, `${prefix}${key}.`) : [`${prefix}${key}`]);

const placeholders = (value: string): string =>
    [...value.matchAll(/\{\{(\w+)\}\}/g)].map(m => m[1]).sort().join(',');

const flattenEntries = (node: Json, prefix = ''): [string, string][] =>
    Object.entries(node).flatMap(([key, value]) =>
        typeof value === 'object' ? flattenEntries(value, `${prefix}${key}.`) : [[`${prefix}${key}`, value] as [string, string]]);

// Spec 12.4 namespaces plus the extra ones this app adds.
const NAMESPACES = ['nav', 'common', 'errors', 'offers', 'offerwall', 'points', 'redemption', 'admin', 'tasks',
    'profile', 'welcome', 'navbar', 'dashboard', 'countries'];

const locales: Record<string, Json> = { en: en as Json, ru: ru as Json, ua: ua as Json };

describe('locales', () => {
    it.each(NAMESPACES)('en, ru and ua have identical key sets for "%s"', (ns) => {
        const enKeys = flattenKeys(locales.en[ns] as Json).sort();
        expect(enKeys.length).toBeGreaterThan(0);
        expect(flattenKeys(locales.ru[ns] as Json).sort()).toEqual(enKeys);
        expect(flattenKeys(locales.ua[ns] as Json).sort()).toEqual(enKeys);
    });

    it('uses the same interpolation placeholders in every locale', () => {
        const enEntries = new Map(flattenEntries(locales.en));
        for (const lang of ['ru', 'ua']) {
            for (const [key, value] of flattenEntries(locales[lang])) {
                const enValue = enEntries.get(key);
                if (enValue !== undefined) {
                    expect(`${lang}:${key}:${placeholders(value)}`).toBe(`${lang}:${key}:${placeholders(enValue)}`);
                }
            }
        }
    });

    it('has a translated country name for every ISO code in ru', () => {
        const codes = Object.keys(locales.en.countries as Json);
        expect(codes).toHaveLength(194);
        for (const code of codes) {
            expect(code).toMatch(/^[A-Z]{2}$/);
            expect((locales.ru.countries as Json)[code]).toBeTruthy();
        }
    });

    it('welcome copy contains no lottery or prize wording', () => {
        // Values only: the key names (e.g. `features.lottery`) are kept so WelcomePage needs no change.
        const text = ['en', 'ru', 'ua']
            .flatMap(lang => flattenEntries(locales[lang].welcome as Json).map(([, value]) => value))
            .join(' ')
            .toLowerCase();
        for (const word of ['lotter', 'prize', 'jackpot', 'лотер', 'приз', 'джекпот', 'deposit', 'withdraw']) {
            expect(text).not.toContain(word);
        }
    });
});
