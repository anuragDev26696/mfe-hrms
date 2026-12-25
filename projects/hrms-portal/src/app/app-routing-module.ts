import { loadRemoteModule } from '@angular-architects/module-federation';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard, guestGuard, permissionGuard, roleGuard } from 'shared-state';
import { UserRoles } from 'shared-api';
import { MainLayout } from './layout/main-layout/main-layout';

const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Dashboard - HRMS',
        loadComponent: () => import('./pages/dashboard/dashboard').then(d => d.Dashboard),
      },
      {
        path: 'sessions',
        title: 'Active Sessions - HRMS',
        loadComponent: () => import('./pages/sessions/sessions').then(s => s.Sessions),
      },
      {
        path: 'departments',
        children: [
          {
            path: '',
            loadComponent: () => import('./pages/departments/departments-page/departments-page').then(d => d.DepartmentsPage),
            title: 'Departments',
          },
          {
            path: 'new',
            loadComponent: () => import('./pages/departments/department-form/department-form').then(d => d.DepartmentForm),
            title: 'Create Department',
          },
          {
            path: ':id/edit',
            loadComponent: () => import('./pages/departments/department-form/department-form').then(d => d.DepartmentForm),
            title: 'Edit Department',
          },
        ],
      },
    ],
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
    path: 'employee',
    loadChildren: () => loadRemoteModule({type: 'module', remoteEntry: 'http://localhost:4201/remoteEntry.js', exposedModule: './Module'}).then((m) => m.EmployeeModule),
    canActivate: [authGuard, permissionGuard],
    data: {permissions: ['Employee.Search']},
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
