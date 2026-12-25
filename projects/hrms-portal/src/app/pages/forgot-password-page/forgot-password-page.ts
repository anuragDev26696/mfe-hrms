import { Component, computed, inject, OnDestroy, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToasterService, FormFieldModule } from 'shared-ui';
import { LucideDynamicIcon } from '@lucide/angular';
import { Store } from '@ngxs/store';
import { AuthActions, AuthSelectors } from 'shared-state';

@Component({
  selector: 'app-forgot-password-page',
  imports: [ReactiveFormsModule, RouterLink, FormFieldModule, LucideDynamicIcon],
  styleUrl: './forgot-password-page.scss',
  templateUrl: './forgot-password-page.html',
})
export class ForgotPasswordPage implements OnDestroy {
  private readonly store = inject(Store);
  private readonly toaster = inject(ToasterService);
  private readonly router = inject(Router);
  
  readonly isLoading = this.store.selectSignal(AuthSelectors.isLoading);
  readonly resetToken = this.store.selectSignal(AuthSelectors.resetToken);
  readonly resetTokenExpiresAt = this.store.selectSignal(AuthSelectors.resetTokenExpiresAt);

  emailCtrl = new FormControl<string>('', [Validators.required, Validators.email, Validators.maxLength(150)]);
  passwordCtrl = new FormControl<string>('', [Validators.required, Validators.maxLength(150)]);

  passwordVisible = signal(false);
  protected readonly toggleIcon = computed(() => (!this.passwordVisible() ? 'eye' : 'eye-off'));

  otpRequested = signal(false);
  remainingSeconds = signal(0);
  private timerInterval: ReturnType<typeof setInterval> | null = null;

  // Formatted timer string (e.g., "02:15")
  protected readonly formattedTime = computed(() => {
    const totalSeconds = this.remainingSeconds();
    if (totalSeconds <= 0) return '00:00';
    const minutes = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  });

  protected forgetPassword(): void {
    if (!this.emailCtrl.valid || !this.emailCtrl.value || this.isLoading()) return;

    // this.store.dispatch(new AuthActions.ClearPasswordReset());
    
    this.store.dispatch(new AuthActions.ForgotPassword(this.emailCtrl.value)).subscribe({
      next: () => {
        const token = this.resetToken();
        const expiresAt = this.resetTokenExpiresAt();
        if (!token || !expiresAt) {
          this.toaster.error('Password reset token was not returned.');
          return;
        }
        this.otpRequested.set(true);
        this.startCountdown(expiresAt);
      },
      error: (err) => {
        console.log(err);
      }
    });
  }

  protected resendOtp(): void {
    this.forgetPassword();
  }

  private startCountdown(expiresAt: string): void {
    this.clearTimer();
    const expirationTime = new Date(expiresAt).getTime();

    if (Number.isNaN(expirationTime)) {
      this.remainingSeconds.set(0);
      return;
    }

    const updateRemainingTime = (): void => {
      const seconds = Math.max(0, Math.ceil((expirationTime - Date.now()) / 1000));
      this.remainingSeconds.set(seconds);
      if (seconds <= 0) {
        this.clearTimer();
      }
    };
    updateRemainingTime();
    if (this.remainingSeconds() > 0) {
      this.timerInterval = setInterval(updateRemainingTime, 1000);
    }
  }

  private clearTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  protected setNewPassword(): void {
    const token = this.resetToken();

    if (!token || this.remainingSeconds() <= 0) {
      this.toaster.error('Your reset token has expired. Request a new one.');
      return;
    }

    if (!this.passwordCtrl.valid || !this.passwordCtrl.value || this.isLoading()) return;
    
    this.store.dispatch(new AuthActions.ResetPassword(token, this.passwordCtrl.value)).subscribe({
      next: () => {
        this.clearTimer();
        this.toaster.success('Password reset successfully.');
        this.router.navigateByUrl('/login', { replaceUrl: true });
      },
    });
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }
}
