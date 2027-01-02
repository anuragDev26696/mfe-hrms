import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonDirective, DialogModule, DialogRef, DIALOG_DATA, FormFieldModule, Switch } from 'shared-ui';
import { Store } from '@ngxs/store';
import { ReligionResponse } from 'shared-api';
import { ReligionActions, ReligionSelectors } from 'shared-state';

@Component({
  imports: [FormFieldModule, ButtonDirective, DialogModule, Switch, ReactiveFormsModule],
  selector: 'app-religion-form-dialog',
  styleUrl: './religion-form-dialog.scss',
  templateUrl: './religion-form-dialog.html',
})
export class ReligionFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(Store);
  private readonly dialogRef = inject(DialogRef<boolean>);

  readonly religion = inject<ReligionResponse | null>(DIALOG_DATA);
  readonly isSaving = this.store.selectSignal(ReligionSelectors.isSaving);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    isActive: [true],
  });

  constructor() {
    if (this.religion) {
      this.form.patchValue(this.religion);
    }
  }

  close(): void {
    this.dialogRef.close(false);
  }

  submit(): void {
    if (this.form.invalid || this.isSaving()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const req = {
      name: value.name.trim(),
      isActive: value.isActive,
    }

    const action = this.religion
      ? new ReligionActions.Update(this.religion.id, req)
      : new ReligionActions.Create(req);

    this.store.dispatch(action).subscribe({
      next: () => this.dialogRef.close(true),
      error: () => {},
    });
  }
}
