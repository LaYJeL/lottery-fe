/**
 * Shared Tailwind class strings for new UI (CLAUDE.md 3.7 "extract repeated styles").
 * Palette: indigo-600 primary, purple-600 secondary, slate-800 surfaces, slate-400 secondary text.
 */
export const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400';

export const ui = {
    page: 'mx-auto w-full max-w-6xl px-4 pb-16 pt-6 text-white sm:px-6 sm:pt-8',
    card: 'rounded-2xl border border-white/10 bg-slate-800/70 p-5 shadow-lg shadow-black/10 backdrop-blur-xl sm:p-6',
    cardInteractive: 'transition-[transform,border-color] duration-200 hover:border-indigo-400/40 motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none',
    sectionTitle: 'text-lg font-semibold text-white',
    muted: 'text-slate-400',
    primaryLink: `inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 font-semibold text-white shadow-lg shadow-indigo-900/30 transition-opacity hover:opacity-90 ${focusRing}`,
    secondaryLink: `inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 font-medium text-white transition-colors hover:bg-white/10 ${focusRing}`,
    textLink: `font-medium text-indigo-300 underline-offset-4 hover:text-indigo-200 hover:underline ${focusRing}`,
    appear: 'motion-safe:animate-slide-up',
    label: 'mb-1.5 block text-sm text-slate-400',
    td: 'px-4 py-3 align-top text-slate-200',
    smallButton: `inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-200 transition-colors hover:bg-white/10 ${focusRing}`,
    mono: 'break-all font-mono text-xs text-slate-300',
    input: 'w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 transition-colors focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60',
} as const;
