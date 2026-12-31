import { Component, DestroyRef, inject } from '@angular/core';
import { ShiftActions, ShiftAssignmentActions, ShiftAssignmentSelectors, ShiftSelectors } from 'shared-state';
import { ButtonDirective, FormFieldModule, DialogModule, DIALOG_DATA, DialogRef, SelectModule } from 'shared-ui';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngxs/store';
import { LucideDynamicIcon } from '@lucide/angular';

interface ShiftAssignmentDialogData {
  employeeId: number;
}

@Component({
  imports: [ButtonDirective, LucideDynamicIcon, SelectModule, FormFieldModule, DialogModule, ReactiveFormsModule,],
  selector: 'app-shift-assignment-dialog',
  styleUrl: './shift-assignment-dialog.scss',
  templateUrl: './shift-assignment-dialog.html',
})
export class ShiftAssignmentDialog {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialogRef = inject(DialogRef<boolean>);
  private readonly data = inject<ShiftAssignmentDialogData>(DIALOG_DATA);

  readonly shifts = this.store.selectSignal(ShiftSelectors.shifts);
  readonly isShiftLoading = this.store.selectSignal(ShiftSelectors.isLoading);
  readonly isSaving = this.store.selectSignal(ShiftAssignmentSelectors.isSaving);
  readonly error = this.store.selectSignal(ShiftAssignmentSelectors.error);

  readonly form = this.fb.nonNullable.group({
    shiftId: [0, [Validators.required, Validators.min(1)]],
    effectiveFrom: ['', Validators.required],
    remarks: ['', Validators.maxLength(500)],
  });

  constructor() {
    this.store.dispatch(
      new ShiftActions.Search({
        isActive: true,
        pageNumber: 1,
        pageSize: 100,
      }),
    );
  }

  submit(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    this.store.dispatch(new ShiftAssignmentActions.Assign({
      employeeId: this.data.employeeId,
      shiftId: value.shiftId,
      effectiveFrom: value.effectiveFrom,
      remarks: value.remarks.trim() || null,
    }))
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe(() => {
      if (!this.error()) {
        this.dialogRef.close(true);
      }
    });
  }

  close(): void {
    if (!this.isSaving()) {
      this.dialogRef.close(false);
    }
  }

  get availableShifts() {
    return this.shifts()?.items ?? [];
  }
}
