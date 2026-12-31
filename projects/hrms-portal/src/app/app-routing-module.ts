import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard, guestGuard } from 'shared-state';
import { MainLayout } from './layout/main-layout/main-layout';

const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    loadChildren: () => import('./layout/admin-routes.module').then(ar => ar.AdminRouteModule),
    canActivate: [authGuard],
  },
  {
    path: 'login',
    title: 'HRMS - Login',
    loadComponent: () => import('./pages/login-page/login-page').then(l => l.LoginPage),
    canActivate: [guestGuard]
  },
  {
    path: 'forgot-password',
    title: 'HRMS - - Forgot Password',
    loadComponent: () => import('./pages/forgot-password-page/forgot-password-page').then(f => f.ForgotPasswordPage),
    canActivate: [guestGuard]
  },
  {
    path: '**',
    redirectTo: ''
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
