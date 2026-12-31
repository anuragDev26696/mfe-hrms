export type ButtonColor = | 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'neutral';

export type ButtonVariant = | 'filled' | 'tonal' | 'outlined' | 'text' | 'elevated';

export type ButtonAppearance = | 'button' | 'icon' | 'fab' | 'extended-fab';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';
export type ButtonRounded = 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';

export const BASE_CLASSES = [
  'inline-flex',
  'items-center',
  'justify-center',
  'gap-2',
  'whitespace-nowrap',
  'transition-all',
  'duration-200',
  'outline-none',
  'border',
  'leading-none',
  'focus-visible:ring-2',
  'focus-visible:ring-offset-2',
  'focus-visible:ring-offset-white',
  'dark:focus-visible:ring-offset-slate-950',
  'not-disabled:cursor-pointer',
  'disabled:pointer-events-none',
  'disabled:cursor-not-allowed',
  'disabled:shadow-none',
  'select-none',
] as const;
export const DISABLED_CLASSES: Record<ButtonVariant, string[]> = {
  filled: ['disabled:bg-gray-200', 'disabled:text-gray-400', 'disabled:border-gray-200', 'dark:disabled:bg-slate-700', 'dark:disabled:text-slate-500','dark:disabled:border-slate-700',],
  tonal: ['disabled:bg-gray-100', 'disabled:text-gray-400', 'disabled:border-gray-100', 'dark:disabled:bg-slate-700', 'dark:disabled:text-slate-500','dark:disabled:border-slate-700',],
  elevated: ['disabled:bg-gray-200', 'disabled:text-gray-400', 'disabled:border-gray-200', 'dark:disabled:bg-slate-700', 'dark:disabled:text-slate-500','dark:disabled:border-slate-700',],
  outlined: ['disabled:bg-transparent', 'disabled:text-gray-400', 'disabled:border', 'disabled:border-gray-300', 'dark:disabled:text-slate-500', 'dark:disabled:border-slate-700',],
  text: ['disabled:bg-transparent', 'disabled:text-gray-400', 'disabled:border-transparent', 'dark:disabled:text-slate-500',],
} as const;

export const SIZE_CLASSES: Record<ButtonSize, string[]> = {
  xs: ['min-h-7', 'px-2', 'text-xs'],
  sm: ['min-h-8', 'px-3', 'text-sm'],
  md: ['min-h-10', 'px-4', 'text-md'],
  lg: ['min-h-12', 'px-5', 'text-base'],
} as const;

export const ICON_SIZE_CLASSES: Record<ButtonSize, string[]> = {
  xs: ['size-7'],
  sm: ['size-8'],
  md: ['size-10'],
  lg: ['size-12'],
} as const;

export const SPINNER_SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'size-3',
  sm: 'size-3.5',
  md: 'size-4',
  lg: 'size-5',
} as const;

export const ROUNDED_CLASSES: Record<ButtonRounded, string> = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  full: 'rounded-full',
} as const;

export const BUTTON_RADIUS_CLASSES: Record<ButtonSize, string> = {
  xs: 'rounded',
  sm: 'rounded-md',
  md: 'rounded-lg',
  lg: 'rounded-xl',
} as const;

export const COLOR_CLASSES: Record<ButtonColor, Record<ButtonVariant, string[]>> = {
  primary: {
    filled: ['border-transparent', 'bg-indigo-600', 'text-white', 'hover:bg-indigo-700', 'focus-visible:ring-indigo-500', 'dark:bg-indigo-500', 'dark:text-white', 'dark:hover:bg-indigo-400', 'dark:focus-visible:ring-indigo-400'],
    tonal: ['border-transparent', 'bg-indigo-100', 'text-indigo-800', 'hover:bg-indigo-200', 'focus-visible:ring-indigo-500', 'dark:bg-indigo-950', 'dark:text-indigo-200', 'dark:hover:bg-indigo-900', 'dark:focus-visible:ring-indigo-400'],
    outlined: ['border-indigo-600', 'bg-transparent', 'text-indigo-700', 'hover:bg-indigo-50', 'focus-visible:ring-indigo-500', 'dark:border-indigo-400', 'dark:text-indigo-300', 'dark:hover:bg-indigo-950', 'dark:focus-visible:ring-indigo-400'],
    text: ['border-transparent', 'bg-transparent', 'text-indigo-700', 'hover:bg-indigo-50', 'focus-visible:ring-indigo-500', 'dark:text-indigo-300', 'dark:hover:bg-indigo-950', 'dark:focus-visible:ring-indigo-400'],
    elevated: ['border-transparent', 'bg-white', 'text-indigo-700', 'shadow-sm', 'hover:bg-indigo-50', 'hover:shadow-md', 'focus-visible:ring-indigo-500', 'dark:bg-slate-800', 'dark:text-indigo-300', 'dark:hover:bg-slate-700', 'dark:focus-visible:ring-indigo-400'],
  },
  secondary: {
    filled: ['border-transparent', 'bg-slate-600', 'text-white', 'hover:bg-slate-700', 'focus-visible:ring-slate-500', 'dark:bg-slate-600', 'dark:text-white', 'dark:hover:bg-slate-500', 'dark:focus-visible:ring-slate-400',],
    tonal: ['border-transparent', 'bg-slate-100', 'text-slate-800', 'hover:bg-slate-200', 'focus-visible:ring-slate-500', 'dark:bg-slate-800', 'dark:text-slate-200', 'dark:hover:bg-slate-700', 'dark:focus-visible:ring-slate-400',],
    outlined: ['border-slate-400', 'text-slate-700', 'hover:bg-slate-50', 'focus-visible:ring-slate-500', 'dark:border-slate-600', 'dark:text-slate-300', 'dark:hover:bg-slate-800', 'dark:focus-visible:ring-slate-400',],
    text: ['border-transparent', 'text-slate-700', 'hover:bg-slate-100', 'focus-visible:ring-slate-500', 'dark:text-slate-300', 'dark:hover:bg-slate-800', 'dark:focus-visible:ring-slate-400',],
    elevated: ['border-transparent', 'bg-white', 'text-slate-700', 'shadow-sm', 'hover:bg-slate-50', 'hover:shadow-md', 'focus-visible:ring-slate-500', 'dark:bg-slate-800', 'dark:text-slate-200', 'dark:hover:bg-slate-700', 'dark:focus-visible:ring-slate-400',],
  },
  success: {
    filled: ['border-transparent', 'bg-green-600', 'text-white', 'hover:bg-green-700', 'focus-visible:ring-green-500', 'dark:bg-green-500', 'dark:text-slate-950', 'dark:hover:bg-green-400', 'dark:focus-visible:ring-green-400',],
    tonal: ['border-transparent', 'bg-green-100', 'text-green-800', 'hover:bg-green-200', 'focus-visible:ring-green-500', 'dark:bg-green-950', 'dark:text-green-300', 'dark:hover:bg-green-900', 'dark:focus-visible:ring-green-400',],
    outlined: ['border-green-600', 'text-green-700', 'hover:bg-green-50', 'focus-visible:ring-green-500', 'dark:border-green-500', 'dark:text-green-400', 'dark:hover:bg-green-950', 'dark:focus-visible:ring-green-400',],
    text: ['border-transparent', 'text-green-700', 'hover:bg-green-50', 'focus-visible:ring-green-500', 'dark:text-green-400', 'dark:hover:bg-green-950', 'dark:focus-visible:ring-green-400',],
    elevated: ['border-transparent', 'bg-white', 'text-green-700', 'shadow-sm', 'hover:bg-green-50', 'hover:shadow-md', 'focus-visible:ring-green-500', 'dark:bg-slate-800', 'dark:text-green-400', 'dark:hover:bg-slate-700', 'dark:focus-visible:ring-green-400',],
  },
  danger: {
    filled: ['border-transparent', 'bg-red-600', 'text-white', 'hover:bg-red-700', 'focus-visible:ring-red-500', 'dark:bg-red-500', 'dark:text-white', 'dark:hover:bg-red-400', 'dark:focus-visible:ring-red-400',],
    tonal: ['border-transparent', 'bg-red-100', 'text-red-800', 'hover:bg-red-200', 'focus-visible:ring-red-500', 'dark:bg-red-950', 'dark:text-red-300', 'dark:hover:bg-red-900', 'dark:focus-visible:ring-red-400',
    ],
    outlined: ['border-red-600', 'text-red-700', 'hover:bg-red-50', 'focus-visible:ring-red-500', 'dark:border-red-500', 'dark:text-red-400', 'dark:hover:bg-red-950', 'dark:focus-visible:ring-red-400',],
    text: ['border-transparent', 'text-red-700', 'hover:bg-red-50', 'focus-visible:ring-red-500', 'dark:text-red-400', 'dark:hover:bg-red-950', 'dark:focus-visible:ring-red-400',],
    elevated: ['border-transparent', 'bg-white', 'text-red-700', 'shadow-sm', 'hover:bg-red-50', 'hover:shadow-md', 'focus-visible:ring-red-500', 'dark:bg-slate-800', 'dark:text-red-400', 'dark:hover:bg-slate-700', 'dark:focus-visible:ring-red-400',],
  },
  warning: {
    filled: ['border-transparent', 'bg-amber-500', 'text-white', 'hover:bg-amber-600', 'focus-visible:ring-amber-500', 'dark:bg-amber-400', 'dark:text-slate-950', 'dark:hover:bg-amber-300', 'dark:focus-visible:ring-amber-400',],
    tonal: ['border-transparent', 'bg-amber-100', 'text-amber-900', 'hover:bg-amber-200', 'focus-visible:ring-amber-500', 'dark:bg-amber-950', 'dark:text-amber-300', 'dark:hover:bg-amber-900', 'dark:focus-visible:ring-amber-400',],
    outlined: ['border-amber-500', 'text-amber-700', 'hover:bg-amber-50', 'focus-visible:ring-amber-500', 'dark:border-amber-500', 'dark:text-amber-400', 'dark:hover:bg-amber-950', 'dark:focus-visible:ring-amber-400',],
    text: ['border-transparent', 'text-amber-700', 'hover:bg-amber-50', 'focus-visible:ring-amber-500', 'dark:text-amber-400', 'dark:hover:bg-amber-950', 'dark:focus-visible:ring-amber-400',],
    elevated: ['border-transparent', 'bg-white', 'text-amber-700', 'shadow-sm', 'hover:bg-amber-50', 'hover:shadow-md', 'focus-visible:ring-amber-500', 'dark:bg-slate-800', 'dark:text-amber-400', 'dark:hover:bg-slate-700', 'dark:focus-visible:ring-amber-400',],
  },
  info: {
    filled: ['border-transparent', 'bg-sky-600', 'text-white', 'hover:bg-sky-700', 'focus-visible:ring-sky-500', 'dark:bg-sky-500', 'dark:text-slate-950', 'dark:hover:bg-sky-400', 'dark:focus-visible:ring-sky-400',],
    tonal: ['border-transparent', 'bg-sky-100', 'text-sky-800', 'hover:bg-sky-200', 'focus-visible:ring-sky-500', 'dark:bg-sky-950', 'dark:text-sky-300', 'dark:hover:bg-sky-900', 'dark:focus-visible:ring-sky-400',],
    outlined: ['border-sky-600', 'text-sky-700', 'hover:bg-sky-50', 'focus-visible:ring-sky-500', 'dark:border-sky-500', 'dark:text-sky-400', 'dark:hover:bg-sky-950', 'dark:focus-visible:ring-sky-400',],
    text: ['border-transparent', 'text-sky-700', 'hover:bg-sky-50', 'focus-visible:ring-sky-500', 'dark:text-sky-400', 'dark:hover:bg-sky-950', 'dark:focus-visible:ring-sky-400',],
    elevated: ['border-transparent', 'bg-white', 'text-sky-700', 'shadow-sm', 'hover:bg-sky-50', 'hover:shadow-md', 'focus-visible:ring-sky-500', 'dark:bg-slate-800', 'dark:text-sky-400', 'dark:hover:bg-slate-700', 'dark:focus-visible:ring-sky-400',],
  },
  neutral: {
    filled: ['border-transparent', 'bg-gray-700', 'text-white', 'hover:bg-gray-800', 'focus-visible:ring-gray-500', 'dark:bg-slate-700', 'dark:text-slate-100', 'dark:hover:bg-slate-600', 'dark:focus-visible:ring-slate-400',],
    tonal: ['border-transparent', 'bg-gray-100', 'text-gray-800', 'hover:bg-gray-200', 'focus-visible:ring-gray-500', 'dark:bg-slate-800', 'dark:text-slate-200', 'dark:hover:bg-slate-700', 'dark:focus-visible:ring-slate-400',],
    outlined: ['border-gray-300', 'text-gray-700', 'hover:bg-gray-50', 'focus-visible:ring-gray-500', 'dark:border-slate-600', 'dark:text-slate-300', 'dark:hover:bg-slate-800', 'dark:focus-visible:ring-slate-400',],
    text: ['border-transparent', 'text-gray-700', 'hover:bg-gray-100', 'focus-visible:ring-gray-500', 'dark:text-slate-300', 'dark:hover:bg-slate-800', 'dark:focus-visible:ring-slate-400',],
    elevated: ['border-transparent', 'bg-white', 'text-gray-700', 'shadow-sm', 'hover:bg-gray-50', 'hover:shadow-md', 'focus-visible:ring-gray-500', 'dark:bg-slate-800', 'dark:text-slate-200', 'dark:hover:bg-slate-700', 'dark:focus-visible:ring-slate-400',],
  },
} as const;

export const APPEARANCE_CLASSES: Record<ButtonAppearance, string[]> = {
  button: [],
  icon: ['shrink-0', 'p-0'],
  fab: ['shrink-0', 'p-0', 'shadow-lg', 'hover:shadow-xl'],
  'extended-fab': ['px-5', 'shadow-lg', 'hover:shadow-xl'],
} as const;