export type ProgressColor = | 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'neutral';

export type ProgressBarMode = 'determinate' | 'indeterminate' | 'buffer' | 'query';
export type ProgressSpinnerMode = 'determinate' | 'indeterminate';
export type ProgressShape = 'pill' | 'rounded' | 'square';
export type ProgressSize = 'sm' | 'md' | 'lg';
export type SpinnerLineCap = 'round' | 'butt' | 'square';

export const PROGRESS_COLOR_CLASSES: Record<
  ProgressColor,
  {
    track: string;
    indicator: string;
    buffer: string;
    stroke: string;
    trackStroke: string;
    text: string;
  }
> = {
  primary: {
    track: 'bg-indigo-100',
    indicator: 'bg-indigo-600',
    buffer: 'bg-indigo-200',
    stroke: 'stroke-indigo-600',
    trackStroke: 'stroke-indigo-100',
    text: 'text-indigo-700',
  },
  secondary: {
    track: 'bg-slate-100',
    indicator: 'bg-slate-600',
    buffer: 'bg-slate-200',
    stroke: 'stroke-slate-600',
    trackStroke: 'stroke-slate-200',
    text: 'text-slate-700',
  },
  success: {
    track: 'bg-green-100',
    indicator: 'bg-green-600',
    buffer: 'bg-green-200',
    stroke: 'stroke-green-600',
    trackStroke: 'stroke-green-100',
    text: 'text-green-700',
  },
  danger: {
    track: 'bg-red-100',
    indicator: 'bg-red-600',
    buffer: 'bg-red-200',
    stroke: 'stroke-red-600',
    trackStroke: 'stroke-red-100',
    text: 'text-red-700',
  },
  warning: {
    track: 'bg-amber-100',
    indicator: 'bg-amber-500',
    buffer: 'bg-amber-200',
    stroke: 'stroke-amber-500',
    trackStroke: 'stroke-amber-100',
    text: 'text-amber-700',
  },
  info: {
    track: 'bg-sky-100',
    indicator: 'bg-sky-600',
    buffer: 'bg-sky-200',
    stroke: 'stroke-sky-600',
    trackStroke: 'stroke-sky-100',
    text: 'text-sky-700',
  },
  neutral: {
    track: 'bg-gray-100',
    indicator: 'bg-gray-700',
    buffer: 'bg-gray-300',
    stroke: 'stroke-gray-700',
    trackStroke: 'stroke-gray-200',
    text: 'text-gray-700',
  },
};