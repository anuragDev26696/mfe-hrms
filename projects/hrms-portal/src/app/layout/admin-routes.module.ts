import { loadRemoteModule } from "@angular-architects/module-federation";
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { UserPermissions, UserRoles } from 'shared-api';
import { authGuard, permissionGuard } from "shared-state";

const adminRoutes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        title: 'Dashboard - HRMS',
        loadComponent: () => import('../pages/dashboard/dashboard').then(d => d.Dashboard),
    },
    {
        path: 'sessions',
        title: 'Active Sessions - HRMS',
        loadComponent: () => import('../pages/sessions/sessions').then(s => s.Sessions),
    },
    {
        path: 'departments',
        children: [
            {
                path: '',
                loadComponent: () => import('../pages/departments/departments-page/departments-page').then(d => d.DepartmentsPage),
                title: 'Departments',
            },
            {
                path: 'new',
                loadComponent: () => import('../pages/departments/department-form/department-form').then(d => d.DepartmentForm),
                title: 'Create Department',
                canActivate: [permissionGuard],
                data: {permissions: [UserPermissions.DepartmentCreate]}
            },
            {
                path: ':id/edit',
                loadComponent: () => import('../pages/departments/department-form/department-form').then(d => d.DepartmentForm),
                title: 'Edit Department',
                canActivate: [permissionGuard],
                data: {permissions: [UserPermissions.DepartmentUpdate]}
            },
        ],
    },
    {
        path: 'employees',
        loadChildren: () => import('../pages/employees/employee-routing.module').then(em => em.EmployeeRouteModule),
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
        loadComponent: () => import('../pages/roles-page/roles-page').then(m => m.RolesPage),
        canActivate: [permissionGuard],
        data: {permissions: [UserPermissions.RoleView]}
    },
    {
        path: 'roles/:id/permissions',
        title: 'Manage Role\'s Permissions',
        loadComponent: () => import('../pages/roles-page/role-permissions/role-permissions').then(m => m.RolePermissions),
        canActivate: [permissionGuard],
        data: {permissions: [UserPermissions.RoleUpdate]}
    },
    {
        path: 'religions',
        title: 'Religion Master - HRMS',
        loadComponent: () => import('../pages/religion-page/religion-page').then(m => m.ReligionPage),
        canActivate: [permissionGuard],
        data: {
            permissions: [UserPermissions.HolidayManage],
        },
    },
    {
        path: 'holidays',
        title: 'Holiday Management - HRMS',
        loadComponent: () => import('../pages/holiday-page/holiday-page').then(m => m.HolidayPage),
        canActivate: [permissionGuard],
        data: {
            permissions: [UserPermissions.HolidayManage],
        },
    },
    {
        path: 'leave-types',
        title: 'Leave Types',
        loadChildren: () => import('../pages/leave-types-page/leaveTypes-routing.module').then(lt => lt.LeaveTypeRouteModule),
    },
    {
        path: 'leave-policies',
        title: 'Leave Policies',
        loadChildren: () => import('../pages/leave-policies/leave-policy-routing.module').then(lt => lt.LeavPolicyRouteModule),
    },
    {
        path: 'leave-balances',
        title: 'Leave Balances',
        loadComponent: () => import('../pages/leave-balances/leave-balances').then(m => m.LeaveBalances),
    },
    {
        path: 'attendance',
        title: 'Attendance Management - HRMS',
        loadComponent: () => import('../pages/attendance/attendance-management/attendance-management').then(m => m.AttendanceManagement),
        canActivate: [permissionGuard],
        data: { permissions: [UserPermissions.AttendanceViewAll]},
    },
    {
        path: 'attendance-reports',
        title: 'Attendance Reports - HRMS',
        loadComponent: () => import('../pages/attendance/attendance-report/attendance-report').then(m => m.AttendanceReport),
        canActivate: [permissionGuard],
        data: {
            permissions: [UserPermissions.AttendanceViewAll],
        },
    },

    {
        path: 'shifts',
        title: 'Shift Management - HRMS',
        loadComponent: () => import('../pages/shift-page/shift-page').then((m) => m.ShiftPage),
        canActivate: [permissionGuard],
        data: { permissions: [UserPermissions.ShiftView]},
    },
    {
        path: 'shift-assignments',
        title: 'Employee Shift Assignments - HRMS',
        loadComponent: () => import('../pages/shift-assignment-page/shift-assignment-page').then((m) => m.ShiftAssignmentPage),
        canActivate: [permissionGuard],
        data: {
            permissions: [UserPermissions.ShiftAssignmentView],
        },
    },
    {
        path: 'shift-roster',
        title: 'Shift Roster - HRMS',
        loadComponent: () => import('../pages/shift-roster-page/shift-roster-page').then((m) => m.ShiftRosterPage),
        canActivate: [permissionGuard],
        data: {
            permissions: [UserPermissions.ShiftAssignmentView],
        },
    },
    {
        path: 'shift-change-requests',
        title: 'Shift Change Requests - HRMS',
        loadComponent: () => import('../pages/shift-change-requests/shift-change-requests').then((m) => m.ShiftChangeRequests),
        canActivate: [permissionGuard],
        data: {
            permissions: [UserPermissions.ShiftChangeRequestViewAll],
        },
    },
]
@NgModule({
    imports: [RouterModule.forChild(adminRoutes)]
})
export class AdminRouteModule {}