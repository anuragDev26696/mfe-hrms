import { Component, computed, input } from '@angular/core';
import { PROGRESS_COLOR_CLASSES, ProgressColor, ProgressSpinnerMode, SpinnerLineCap } from '../progress.types';

@Component({
  imports: [],
  selector: 'lib-progress-spinner',
  styleUrls: ['./progress-spinner.css', '../progress.css'],
  templateUrl: './progress-spinner.html',
})
export class ProgressSpinner {
  readonly color = input<ProgressColor>('primary');
  readonly mode = input<ProgressSpinnerMode>('indeterminate');
  readonly value = input<number>(0);
  readonly diameter = input<number>(48);
  readonly strokeWidth = input<number>(4);
  readonly strokeLinecap = input<SpinnerLineCap>('round');
  readonly showTrack = input<boolean>(true);
  readonly showValue = input<boolean>(false);

  protected readonly colorClasses = computed(() => PROGRESS_COLOR_CLASSES[this.color()]);

  protected readonly clampedValue = computed(() => Math.min(100, Math.max(0, this.value())));

  // Diameter ke hisaab se strokeWidth ko 100x100 viewBox me scale kar rahe hain
  protected readonly scaledStrokeWidth = computed(() => (this.strokeWidth() / this.diameter()) * 100);

  protected readonly radius = computed(() => 50 - this.scaledStrokeWidth() / 2);

  protected readonly circumference = computed(() => 2 * Math.PI * this.radius());

  protected readonly dashOffset = computed(() => this.circumference() * (1 - this.clampedValue() / 100));

  protected readonly indicatorStrokeClasses = computed(() => [
    this.colorClasses().stroke,
    this.mode() === 'indeterminate' ? 'animate-spinner-dash' : 'transition-all duration-300 ease-out',
  ]);
}
