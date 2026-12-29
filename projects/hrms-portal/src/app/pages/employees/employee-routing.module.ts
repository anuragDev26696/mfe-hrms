import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

const employeeRoutes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        title: 'Employee List',
        loadComponent: () => import('./employees').then(e => e.Employees),
    },
    {
        path: 'create',
        title: 'Create new employee',
        loadComponent: () => import('./employee-create/employee-create').then(e => e.EmployeeCreate),
    },
    {
        path: ':id',
        title: 'View employee details',
        loadComponent: () => import('./employee-details/employee-details').then(e => e.EmployeeDetails),
    },
    {
        path: ':id/edit',
        title: 'Update employee',
        loadComponent: () => import('./employee-create/employee-create').then(e => e.EmployeeCreate),
    },
];
@NgModule({
    imports: [RouterModule.forChild(employeeRoutes)],
})
export class EmployeeRouteModule {}