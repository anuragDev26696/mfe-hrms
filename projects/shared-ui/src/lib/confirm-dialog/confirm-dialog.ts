import { Component, inject } from '@angular/core';
import { DIALOG_DATA,  DialogModule, DialogRef } from '../dialog';

export interface ConfirmDialogData {
  title: string;
  message: string;
}

@Component({
  imports: [DialogModule],
  selector: 'lib-confirm-dialog',
  styleUrl: './confirm-dialog.css',
  templateUrl: './confirm-dialog.html',
})
export class ConfirmDialog {
  data: ConfirmDialogData = inject(DIALOG_DATA);
  dialogRef = inject(DialogRef);
}
