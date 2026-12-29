import { Component, computed, input } from '@angular/core';
import { PROGRESS_COLOR_CLASSES, ProgressBarMode, ProgressColor, ProgressShape, ProgressSize } from '../progress.types';

const SIZE_CLASSES: Record<ProgressSize, string> = {
  sm: 'h-1',
  md: 'h-2',
  lg: 'h-3',
};

const SHAPE_CLASSES: Record<ProgressShape, string> = {
  pill: 'rounded-full',
  rounded: 'rounded',
  square: 'rounded-none',
};

@Component({
  imports: [],
  selector: 'lib-progress-bar',
  styleUrls: ['./progress-bar.css', '../progress.css'],
  templateUrl: './progress-bar.html',
})
export class ProgressBar {
  readonly color = input<ProgressColor>('primary');
  readonly mode = input<ProgressBarMode>('determinate');
  readonly value = input<number>(0);
  readonly bufferValue = input<number>(0);
  readonly shape = input<ProgressShape>('pill');
  readonly size = input<ProgressSize>('md');
  readonly showLabel = input<boolean>(false);
  readonly label = input<string>('');

  protected readonly colorClasses = computed(() => PROGRESS_COLOR_CLASSES[this.color()]);
  protected readonly shapeClass = computed(() => SHAPE_CLASSES[this.shape()]);

  protected readonly clampedValue = computed(() =>
    Math.min(100, Math.max(0, this.value()))
  );

  protected readonly clampedBufferValue = computed(() =>
    Math.min(100, Math.max(0, this.bufferValue()))
  );

  protected readonly isIndeterminate = computed(
    () => this.mode() === 'indeterminate' || this.mode() === 'query'
  );

  protected readonly trackClasses = computed(() => [
    SIZE_CLASSES[this.size()],
    this.shapeClass(),
    this.colorClasses().track,
  ]);

  protected readonly indicatorClasses = computed(() => [
    this.shapeClass(),
    this.colorClasses().indicator,
    this.mode() === 'indeterminate' ? 'animate-progress-indeterminate' : '',
    this.mode() === 'query' ? 'animate-progress-query' : '',
  ]);
}
