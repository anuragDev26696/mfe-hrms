import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { permissionGuard } from "shared-state";
import { UserPermissions } from "shared-api";

const leaveTypesRoute: Routes = [
    {
        path: '',
        pathMatch: 'full',
        title: 'Leave Types',
        loadComponent: () => import('./leave-policies').then(l => l.LeavePolicies),
    },
    {
        path: 'new',
        title: 'Create new leave type',
        loadComponent: () => import('./leave-policy-form/leave-policy-form').then(m => m.LeavePolicyForm),
        canActivate: [permissionGuard],
        data: {permissions: [UserPermissions.LeavePolicyManage]},
    },
    {
        path: ':id/edit',
        title: 'Update leave type',
        loadComponent: () => import('./leave-policy-form/leave-policy-form').then(m => m.LeavePolicyForm),
        canActivate: [permissionGuard],
        data: {permissions: [UserPermissions.LeavePolicyManage]},
    },
];
@NgModule({
    imports: [RouterModule.forChild(leaveTypesRoute)],
})
export class LeavPolicyRouteModule {}