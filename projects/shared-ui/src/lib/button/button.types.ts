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
  'font-medium',
  'whitespace-nowrap',
  'transition-all',
  'duration-200',
  'outline-none',
  'focus-visible:ring-2',
  'focus-visible:ring-offset-2',
  'not-disabled:cursor-pointer',
  'disabled:pointer-events-none',
  'disabled:cursor-not-allowed',
  // 'disabled:opacity-50',
  'select-none',
] as const;
export const DISABLED_CLASSES: Record<ButtonVariant, string[]> = {
  filled: ['disabled:bg-gray-200', 'disabled:text-gray-400', 'disabled:border-transparent', 'disabled:shadow-none', 'disabled:hover:bg-gray-200'],
  tonal: ['disabled:bg-gray-100', 'disabled:text-gray-400', 'disabled:border-transparent', 'disabled:shadow-none', 'disabled:hover:bg-gray-100'],
  elevated: ['disabled:bg-gray-100', 'disabled:text-gray-400', 'disabled:border-transparent', 'disabled:shadow-none', 'disabled:hover:bg-gray-100'],
  outlined: ['disabled:bg-transparent', 'disabled:text-gray-400', 'disabled:border', 'disabled:border-gray-300', 'disabled:shadow-none', 'disabled:hover:bg-transparent'],
  text: ['disabled:bg-transparent', 'disabled:text-gray-400', 'disabled:border-transparent', 'disabled:shadow-none', 'disabled:hover:bg-transparent'],
} as const;

export const SIZE_CLASSES: Record<ButtonSize, string[]> = {
  xs: ['min-h-7', 'px-2.5', 'text-xs'],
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
    filled: ['bg-indigo-600', 'text-white', 'hover:bg-indigo-700', 'focus-visible:ring-indigo-500'],
    tonal: ['bg-indigo-100', 'text-indigo-800', 'hover:bg-indigo-200', 'focus-visible:ring-indigo-500'],
    outlined: ['border', 'border-indigo-600', 'bg-transparent', 'text-indigo-700', 'hover:bg-indigo-50', 'focus-visible:ring-indigo-500'],
    text: ['bg-transparent', 'text-indigo-700', 'hover:bg-indigo-50', 'focus-visible:ring-indigo-500'],
    elevated: ['bg-white', 'text-indigo-700', 'shadow-sm', 'hover:bg-indigo-50', 'hover:shadow-md', 'focus-visible:ring-indigo-500'],
  },
  secondary: {
    filled: ['bg-slate-600', 'text-white', 'hover:bg-slate-700', 'focus-visible:ring-slate-500'],
    tonal: ['bg-slate-100', 'text-slate-800', 'hover:bg-slate-200', 'focus-visible:ring-slate-500'],
    outlined: ['border', 'border-slate-400', 'text-slate-700', 'hover:bg-slate-50', 'focus-visible:ring-slate-500'],
    text: ['text-slate-700', 'hover:bg-slate-100', 'focus-visible:ring-slate-500'],
    elevated: ['bg-white', 'text-slate-700', 'shadow-sm', 'hover:bg-slate-50', 'hover:shadow-md', 'focus-visible:ring-slate-500'],
  },
  success: {
    filled: ['bg-green-600', 'text-white', 'hover:bg-green-700', 'focus-visible:ring-green-500'],
    tonal: ['bg-green-100', 'text-green-800', 'hover:bg-green-200', 'focus-visible:ring-green-500'],
    outlined: ['border', 'border-green-600', 'text-green-700', 'hover:bg-green-50', 'focus-visible:ring-green-500'],
    text: ['text-green-700', 'hover:bg-green-50', 'focus-visible:ring-green-500'],
    elevated: ['bg-white', 'text-green-700', 'shadow-sm', 'hover:bg-green-50', 'hover:shadow-md', 'focus-visible:ring-green-500'],
  },
  danger: {
    filled: ['bg-red-600', 'text-white', 'hover:bg-red-700', 'focus-visible:ring-red-500'],
    tonal: ['bg-red-100', 'text-red-800', 'hover:bg-red-200', 'focus-visible:ring-red-500'],
    outlined: ['border', 'border-red-600', 'text-red-700', 'hover:bg-red-50', 'focus-visible:ring-red-500'],
    text: ['text-red-700', 'hover:bg-red-50', 'focus-visible:ring-red-500'],
    elevated: ['bg-white', 'text-red-700', 'shadow-sm', 'hover:bg-red-50', 'hover:shadow-md', 'focus-visible:ring-red-500'],
  },
  warning: {
    filled: ['bg-amber-500', 'text-white', 'hover:bg-amber-600', 'focus-visible:ring-amber-500'],
    tonal: ['bg-amber-100', 'text-amber-900', 'hover:bg-amber-200', 'focus-visible:ring-amber-500'],
    outlined: ['border', 'border-amber-500', 'text-amber-700', 'hover:bg-amber-50', 'focus-visible:ring-amber-500'],
    text: ['text-amber-700', 'hover:bg-amber-50', 'focus-visible:ring-amber-500'],
    elevated: ['bg-white', 'text-amber-700', 'shadow-sm', 'hover:bg-amber-50', 'hover:shadow-md', 'focus-visible:ring-amber-500'],
  },
  info: {
    filled: ['bg-sky-600', 'text-white', 'hover:bg-sky-700', 'focus-visible:ring-sky-500'],
    tonal: ['bg-sky-100', 'text-sky-800', 'hover:bg-sky-200', 'focus-visible:ring-sky-500'],
    outlined: ['border', 'border-sky-600', 'text-sky-700', 'hover:bg-sky-50', 'focus-visible:ring-sky-500'],
    text: ['text-sky-700', 'hover:bg-sky-50', 'focus-visible:ring-sky-500'],
    elevated: ['bg-white', 'text-sky-700', 'shadow-sm', 'hover:bg-sky-50', 'hover:shadow-md', 'focus-visible:ring-sky-500'],
  },
  neutral: {
    filled: ['bg-gray-700', 'text-white', 'hover:bg-gray-800', 'focus-visible:ring-gray-500'],
    tonal: ['bg-gray-100', 'text-gray-800', 'hover:bg-gray-200', 'focus-visible:ring-gray-500'],
    outlined: ['border', 'border-gray-300', 'text-gray-700', 'hover:bg-gray-50', 'focus-visible:ring-gray-500'],
    text: ['text-gray-700', 'hover:bg-gray-100', 'focus-visible:ring-gray-500'],
    elevated: ['bg-white', 'text-gray-700', 'shadow-sm', 'hover:bg-gray-50', 'hover:shadow-md', 'focus-visible:ring-gray-500'],
  },
} as const;

export const APPEARANCE_CLASSES: Record<ButtonAppearance, string[]> = {
  button: [],
  icon: ['shrink-0', 'p-0'],
  fab: ['shrink-0', 'p-0', 'shadow-lg', 'hover:shadow-xl'],
  'extended-fab': ['px-5', 'shadow-lg', 'hover:shadow-xl'],
} as const;