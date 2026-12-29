import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EmployeeHome } from './pages/employee-home/employee-home';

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
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EmployeeRoutingModule {}
