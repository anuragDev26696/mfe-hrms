import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Store } from '@ngxs/store';
import { FormFieldModule, ToasterService, TooltipDirective } from 'shared-ui';
import { AuthActions, AuthSelectors } from 'shared-state';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, RouterLink, FormFieldModule, LucideDynamicIcon, TooltipDirective],
  styleUrl: './login-page.scss',
  templateUrl: './login-page.html',
})
export class LoginPage {
  form = new FormGroup({
    'email': new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.email]}),
    'password': new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(6), Validators.maxLength(25)]})
  });
  isVisible = signal(false);
  icon = computed(() => this.isVisible() ? 'eye'  : 'eye-off');

  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly toaster = inject(ToasterService);

  readonly isRequested = this.store.selectSignal(AuthSelectors.isLoading);

  onSubmit(): void {
    if(this.form.invalid){
      this.form.markAllAsTouched();
      return;
    }
    const req = {
      ...this.form.getRawValue(),
      deviceName: navigator.userAgent,
    }
    this.store.dispatch(new AuthActions.Login(req)).subscribe({
      next: () => {
        this.toaster.success("Login successful.");
        this.navigateAfterLogin();
      },
    });
  }

  private navigateAfterLogin(): void {
    const user = this.store.selectSnapshot(AuthSelectors.user);
    if (!user) {
      // this.loginError.set('Unable to load user profile.');
      return;
    }

    const roles = [
      user.primaryRoleName,
      ...(user.roles?.map((role: any) => role.name) ?? []),
    ].map(role => role.toLowerCase());

    const returnUrl = this.activatedRoute.snapshot.queryParamMap.get('returnUrl');

    if (returnUrl?.startsWith('/') && !returnUrl.startsWith('//')) {
      this.router.navigateByUrl(returnUrl, { replaceUrl: true });
      return;
    }
    this.router.navigate(['/'], { replaceUrl: true });
    return;

    if (roles.includes('superadmin') || roles.includes('admin')) {
      this.router.navigate(['/admin']);
      return;
    }

    if (roles.includes('employee')) {
      this.router.navigate(['/employee']);
      return;
    }

    this.router.navigate(['/unauthorized']);
  }
}
