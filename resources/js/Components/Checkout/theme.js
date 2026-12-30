/**
 * Single source of truth for checkout colours (light + dark).
 * Change a colour here and every checkout component follows.
 */
export const theme = {
  page: 'min-h-screen bg-white px-4 py-8 text-slate-900 dark:bg-[#0E1427] dark:text-slate-100 sm:px-6 lg:px-8',
  card: 'rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#131B35] sm:p-6',
  cardTitle: 'text-base font-semibold text-slate-900 dark:text-white',
  divider: 'border-slate-200 dark:border-slate-800',

  strong: 'text-slate-900 dark:text-white',
  body: 'text-slate-700 dark:text-slate-300',
  muted: 'text-slate-500 dark:text-slate-400',
  accent: 'text-indigo-600 dark:text-indigo-400',

  label: 'mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300',
  input:
    'w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-base text-slate-900 placeholder-slate-400 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60 dark:border-slate-700 dark:bg-[#0E1427] dark:text-white dark:placeholder-slate-500 sm:text-sm',

  choiceOn: 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500/40 dark:border-indigo-500/60 dark:bg-indigo-500/10',
  choiceOff:
    'border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0E1427]/80 dark:hover:border-slate-700',
  iconBox:
    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300',
  badge:
    'rounded-md bg-indigo-100 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',

  btnPrimary: 'bg-indigo-600 text-white hover:bg-indigo-500 focus-visible:ring-indigo-500',
  btnSecondary:
    'bg-slate-100 text-slate-700 hover:bg-slate-200 focus-visible:ring-slate-400 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
  btnConfirm: 'bg-blue-600 text-white shadow-sm hover:bg-blue-500 focus-visible:ring-blue-500',
  btnGhost: 'text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300',

  errorBox:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300',
};
