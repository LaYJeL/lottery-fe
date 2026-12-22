/**
 * Shared Tailwind class strings for new UI (CLAUDE.md 3.7 "extract repeated styles").
 * Palette: indigo-600 primary, slate-800 surfaces, slate-400 secondary text; metals and amber only for achievements.
 */
export const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400';

/** A pressed control gives way a little. */
const press = 'duration-150 ease-out-expo motion-safe:active:scale-[0.97]';

const surface = 'rounded-2xl bg-slate-800/60 ring-1 ring-inset ring-white/8';

export const ui = {
    page: 'mx-auto w-full max-w-6xl px-4 pb-16 pt-6 text-white sm:px-6 sm:pt-10',
    pageTitle: 'font-display text-2xl font-semibold leading-tight tracking-tight text-balance text-white sm:text-3xl',
    surface,
    card: `${surface} p-5 sm:p-6`,
    /** The one coloured surface of a page, for what the user came for. */
    hero: 'rounded-2xl bg-linear-to-br from-[#3a2682] to-[#21164d] p-5 text-white sm:p-8',
    cardInteractive: 'group transition-colors duration-300 hover:bg-slate-800',
    sectionTitle: 'text-lg font-semibold text-white',
    muted: 'text-slate-400',
    primaryLink: `inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white transition-[background-color,transform] hover:bg-indigo-500 ${press} ${focusRing}`,
    secondaryLink: `inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 px-5 py-2.5 font-medium text-white transition-[background-color,transform] hover:bg-white/15 ${press} ${focusRing}`,
    textLink: `font-medium text-indigo-300 underline-offset-4 hover:text-indigo-200 hover:underline ${focusRing}`,
    appear: 'motion-safe:animate-slide-up',
    note: 'flex items-start gap-2 text-sm text-slate-300',
    label: 'mb-1.5 block text-sm text-slate-400',
    td: 'px-4 py-3 align-top text-slate-200',
    smallButton: `inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-white/8 px-3 py-1.5 text-sm text-slate-200 transition-[background-color,transform] hover:bg-white/15 ${press} ${focusRing}`,
    mono: 'break-all font-mono text-xs text-slate-300',
    input: 'w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 transition-colors focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60',
} as const;
