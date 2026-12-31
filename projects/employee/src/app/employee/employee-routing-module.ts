import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EmployeeHome } from './pages/employee-home/employee-home';
import { permissionGuard } from 'shared-state';
import { UserPermissions } from 'shared-api';

const routes: Routes = [
  {
    path: '',
    title: 'Employee',
    component: EmployeeHome,
  },
  {
    path: 'leaves',
    title: 'My Leave',
    loadChildren: () => import('./pages/leaves/leave-routing-module').then(m => m.LeaveRoutingModule),
  },
  {
    path: 'attendance',
    loadChildren: () => import('./pages/attendance/attendance-routing-module').then(m => m.AttendanceRoutingModule),
  },
  {
    path: 'attendance-requests',
    loadChildren: () => import('./pages/attendance-request/attendance-request-routing-module').then(m => m.AttendanceRequestRoutingModule),
  },
  {
    path: 'shift-change-requests',
    title: 'My Shift Change Requests - HRMS',
    loadComponent: () => import('./pages/shift-change-requests/shift-change-requests').then((m) => m.ShiftChangeRequests),
    canActivate: [permissionGuard],
    data: {
      permissions: [UserPermissions.ShiftChangeRequestViewOwn],
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EmployeeRoutingModule {}
