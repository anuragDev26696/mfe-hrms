import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

const leaveTypesRoute: Routes = [
    {
        path: '',
        pathMatch: 'full',
        title: 'Leave Types',
        loadComponent: () => import('./leave-types-page').then(l => l.LeaveTypesPage),
    },
    {
        path: 'new',
        title: 'Create new leave type',
        loadComponent: () => import('./leave-type-form/leave-type-form').then(m => m.LeaveTypeForm),
    },
    {
        path: ':id/edit',
        title: 'Update leave type',
        loadComponent: () => import('./leave-type-form/leave-type-form').then(m => m.LeaveTypeForm),
    },
];
@NgModule({
    imports: [RouterModule.forChild(leaveTypesRoute)],
})
export class LeaveTypeRouteModule {}