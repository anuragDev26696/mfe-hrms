import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EmployeeRoutingModule } from './employee-routing-module';
import { EmployeeHome } from './pages/employee-home/employee-home';

@NgModule({
  declarations: [EmployeeHome],
  imports: [CommonModule, EmployeeRoutingModule],
})
export class EmployeeModule {}
