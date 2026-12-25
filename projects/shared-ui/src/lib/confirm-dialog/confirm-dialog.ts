import { Component, inject } from '@angular/core';
import { DIALOG_DATA, DialogActionsDirective, DialogCloseDirective, DialogContentDirective, DialogRef, DialogTitleDirective } from '../dialog';

export interface ConfirmDialogData {
  title: string;
  message: string;
}

@Component({
  imports: [DialogTitleDirective, DialogContentDirective, DialogActionsDirective, DialogCloseDirective],
  selector: 'lib-confirm-dialog',
  styleUrl: './confirm-dialog.css',
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  data: ConfirmDialogData = inject(DIALOG_DATA);
  dialogRef = inject(DialogRef);
}
