import { Directive, TemplateRef, inject } from '@angular/core';
import { SelectValueContext } from './select.types';

@Directive({
  selector: 'ng-template[appSelectValue]',
  standalone: true,
})
export class SelectValueDirective {
  readonly template = inject<TemplateRef<SelectValueContext>>(TemplateRef);
}