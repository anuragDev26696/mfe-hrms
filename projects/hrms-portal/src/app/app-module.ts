import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing-module';
import { provideStore } from '@ngxs/store';
import { AttendanceRequestState, AttendanceState, AuthState, DepartmentState, ShiftAssignmentState, EmployeeState, LeaveBalanceState, LeaveCreditState, LeavePolicyState, LeaveState, LeaveTypeState, RoleState, ShiftState, ShiftRosterState, ShiftChangeRequestState, HolidayState, ReligionState } from 'shared-state';
import { authInterceptor, API_BASE_URL } from 'shared-auth';
import { ButtonDirective, MenuModule, TooltipDirective } from 'shared-ui';
import { App } from './app';
import { provideSharedIcons } from 'shared-icons';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { environment } from '../environments/environment';
import { MainLayout } from './layout/main-layout/main-layout';
import { LucideDynamicIcon } from '@lucide/angular';

@NgModule({
  declarations: [App, MainLayout],
  imports: [BrowserModule, AppRoutingModule, TooltipDirective, LucideDynamicIcon, ButtonDirective, MenuModule],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideStore([AuthState, DepartmentState, EmployeeState, RoleState, LeaveTypeState, LeavePolicyState, LeaveBalanceState, LeaveCreditState, HolidayState, LeaveState, AttendanceState, AttendanceRequestState, ShiftState, ShiftAssignmentState, ShiftRosterState, ShiftChangeRequestState, ReligionState]),
    provideSharedIcons(),
    provideHttpClient(withInterceptors([authInterceptor])),
    {
      provide: API_BASE_URL,
      useValue: environment.apiUrl,
    },
  ],
  bootstrap: [App],
})
export class AppModule {}
