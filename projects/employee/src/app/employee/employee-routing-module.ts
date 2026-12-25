import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EmployeeHome } from './employee-home/employee-home';

const routes: Routes = [
  {
    path: '',
    title: 'Employee',
    component: EmployeeHome,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EmployeeRoutingModule {}
