/** Marks the element that takes focus when the focused control disappears (the `PageHeader` heading). */
const FOCUS_FALLBACK_SELECTOR = '[data-focus-fallback]';

/** True when nothing inside the page has focus, e.g. because the focused element was removed. */
export const isFocusLost = (): boolean => document.activeElement === null || document.activeElement === document.body;

/** Moves focus to the page's fallback target, if the page has one. */
export function focusPageFallback(): void {
    document.querySelector<HTMLElement>(FOCUS_FALLBACK_SELECTOR)?.focus();
}
