import '@testing-library/jest-dom';
import i18n from '../i18n';

// Real translations in tests (spec 12.4); always English regardless of jsdom's navigator.
void i18n.changeLanguage('en');

// Mock window.matchMedia. Tests run with reduced motion, so counted numbers show their final value at once.
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
        matches: query.includes('prefers-reduced-motion: reduce'),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
    }),
});

// Mock IntersectionObserver
class MockIntersectionObserver {
    observe = () => {};
    unobserve = () => {};
    disconnect = () => {};
}
Object.defineProperty(window, 'IntersectionObserver', {
    writable: true,
    value: MockIntersectionObserver,
});

// Mock ResizeObserver
class MockResizeObserver {
    observe = () => {};
    unobserve = () => {};
    disconnect = () => {};
}
Object.defineProperty(window, 'ResizeObserver', {
    writable: true,
    value: MockResizeObserver,
});
