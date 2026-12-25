import { Directive, ElementRef, Input, OnChanges, SimpleChanges, inject } from '@angular/core';

@Directive({
  selector: 'input[type="checkbox"][appIndeterminate]',
  standalone: true,
})
export class IndeterminateDirective implements OnChanges {
  private el = inject(ElementRef<HTMLInputElement>);

  @Input() appIndeterminate = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['appIndeterminate']) {
      this.el.nativeElement.indeterminate = this.appIndeterminate;
    }
  }
}