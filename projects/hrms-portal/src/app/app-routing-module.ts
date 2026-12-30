import { loadRemoteModule } from '@angular-architects/module-federation';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { authGuard, guestGuard, permissionGuard, roleGuard } from 'shared-state';
import { UserPermissions, UserRoles } from 'shared-api';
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
            canActivate: [permissionGuard],
            data: {permissions: [UserPermissions.DepartmentCreate]}
          },
          {
            path: ':id/edit',
            loadComponent: () => import('./pages/departments/department-form/department-form').then(d => d.DepartmentForm),
            title: 'Edit Department',
            canActivate: [permissionGuard],
            data: {permissions: [UserPermissions.DepartmentUpdate]}
          },
        ],
      },
      {
        path: 'employees',
        loadChildren: () => import('./pages/employees/employee-routing.module').then(em => em.EmployeeRouteModule),
      },
      {
        path: 'employee',
        loadChildren: () => loadRemoteModule({type: 'module', remoteEntry: 'http://localhost:4201/remoteEntry.js', exposedModule: './Module'}).then((m) => m.EmployeeModule),
        canActivate: [authGuard, permissionGuard],
        data: {permissions: [UserPermissions.EmployeeView]},
      },
      {
        path: 'roles',
        title: 'Roles',
        loadComponent: () => import('./pages/roles-page/roles-page').then(m => m.RolesPage),
        canActivate: [permissionGuard],
        data: {permissions: [UserPermissions.RoleView]}
      },
      {
        path: 'roles/:id/permissions',
        title: 'Manage Role\'s Permissions',
        loadComponent: () => import('./pages/roles-page/role-permissions/role-permissions').then(m => m.RolePermissions),
        canActivate: [permissionGuard],
        data: {permissions: [UserPermissions.RoleUpdate]}
      },
      {
        path: 'leave-types',
        title: 'Leave Types',
        loadChildren: () => import('./pages/leave-types-page/leaveTypes-routing.module').then(lt => lt.LeaveTypeRouteModule),
      },
      {
        path: 'leave-policies',
        title: 'Leave Policies',
        loadChildren: () => import('./pages/leave-policies/leave-policy-routing.module').then(lt => lt.LeavPolicyRouteModule),
      },
      {
        path: 'leave-balances',
        title: 'Leave Balances',
        loadComponent: () => import('./pages/leave-balances/leave-balances').then(m => m.LeaveBalances),
      },
      {
        path: 'attendance',
        title: 'Attendance Management - HRMS',
        loadComponent: () => import('./pages/attendance/attendance-management/attendance-management').then(m => m.AttendanceManagement),
        canActivate: [permissionGuard],
        data: {
          permissions: [UserPermissions.AttendanceViewAll],
        },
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
    path: '**',
    redirectTo: ''
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
