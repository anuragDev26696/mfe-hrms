import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Store } from '@ngxs/store';
import { ShiftChangeRequest } from 'shared-api';
import { ShiftChangeRequestActions, ShiftChangeRequestSelectors } from 'shared-state';
import { ButtonDirective, DIALOG_DATA, DialogModule, DialogRef, FormFieldModule, SelectModule } from 'shared-ui';

@Component({
  imports: [ButtonDirective, DialogModule, FormFieldModule, SelectModule, ReactiveFormsModule, LucideDynamicIcon],
  selector: 'app-shift-change-review',
  styleUrl: './shift-change-review.scss',
  templateUrl: './shift-change-review.html',
})
export class ShiftChangeReview {
  private readonly store = inject(Store);
  private readonly fb = inject(FormBuilder);
  readonly request = inject<ShiftChangeRequest>(DIALOG_DATA);
  private readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);

  readonly isSaving = this.store.selectSignal(ShiftChangeRequestSelectors.isSaving);

  readonly reviewForm = this.fb.nonNullable.group({
    reviewRemarks: [''],
  });

  approve(): void {
    this.review(ShiftChangeRequestActions.Approve);
  }

  reject(): void {
    this.review(ShiftChangeRequestActions.Reject);
  }

  private review(action: typeof ShiftChangeRequestActions.Approve | typeof ShiftChangeRequestActions.Reject): void {
    if (this.isSaving()) return;
    const payload = this.reviewForm.getRawValue();
    this.store.dispatch(new action(this.request.id, payload)).subscribe(() => {
      this.dialogRef.close(true);
    });
  }
}
