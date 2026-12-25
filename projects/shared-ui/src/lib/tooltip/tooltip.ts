import { Component, Input } from '@angular/core';

@Component({
  imports: [],
  selector: 'lib-tooltip',
  styleUrl: './tooltip.css',
  templateUrl: './tooltip.html',
})
export class Tooltip {
  @Input() text = '';
}
