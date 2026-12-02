import { describe, it, expect } from 'vitest';
import { formatMoney, formatPoints, formatSignedPoints, toIntlLocale } from '../format';
import { isHttpsUrl } from '../safeUrl';

describe('format utils', () => {
    it('maps app languages to Intl locales', () => {
        expect(toIntlLocale('en')).toBe('en-US');
        expect(toIntlLocale('ru')).toBe('ru-RU');
        expect(toIntlLocale('ua')).toBe('uk-UA');
        expect(toIntlLocale('de')).toBe('en-US');
        expect(toIntlLocale(undefined)).toBe('en-US');
    });

    it('formats points and signed points', () => {
        expect(formatPoints(13000, 'en')).toBe('13,000');
        expect(formatSignedPoints(700, 'en')).toBe('+700');
        expect(formatSignedPoints(-700, 'en')).toBe('-700');
        expect(formatSignedPoints(0, 'en')).toBe('0');
    });

    it('formats face values in their currency', () => {
        expect(formatMoney(500, 'USD', 'en')).toBe('$500.00');
        expect(formatMoney(5, 'NOT-A-CURRENCY', 'en')).toBe('5 NOT-A-CURRENCY');
    });
});

describe('isHttpsUrl', () => {
    it('accepts only absolute https URLs', () => {
        expect(isHttpsUrl('https://track.example.com/c?sub=1')).toBe(true);
        expect(isHttpsUrl('http://track.example.com')).toBe(false);
        expect(isHttpsUrl('javascript:alert(1)')).toBe(false);
        expect(isHttpsUrl('/relative')).toBe(false);
        expect(isHttpsUrl('')).toBe(false);
    });
});
