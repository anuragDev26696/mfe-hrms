import { Directive, HostListener, Input, inject } from '@angular/core';
import { DialogRef } from './dialog-ref';

@Directive({
  selector: '[appDialogTitle], [appdialogtitle]',
  standalone: true,
  host: {
    class: 'block shrink-0 text-xl font-semibold text-slate-900 dark:text-slate-100 px-6 pt-6 pb-3 bg-transparent',
  },
})
export class DialogTitleDirective {}

@Directive({
  selector: '[appDialogContent], [appdialogcontent]',
  standalone: true,
  host: {
    class: 'block flex-1 min-h-0 px-6 py-2 overflow-y-auto bg-transparent',
  },
})
export class DialogContentDirective {}

@Directive({
  selector: '[appDialogActions], [appdialogactions]',
  standalone: true,
  host: {
    class: 'flex shrink-0 items-center px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800/80',
    '[class.justify-end]': "align === 'end'",
    '[class.justify-start]': "align === 'start'",
    '[class.justify-center]': "align === 'center'",
  },
})
export class DialogActionsDirective {
  @Input() align: 'end' | 'start' | 'center' = 'end';
}

@Directive({
  selector: '[appDialogClose]',
  standalone: true,
})
export class DialogCloseDirective {
  @Input('appDialogClose') dialogResult: any;

  private dialogRef = inject(DialogRef, { optional: true });

  @HostListener('click')
  onClick(): void {
    if (this.dialogRef) {
      this.dialogRef.close(this.dialogResult);
    }
  }
}