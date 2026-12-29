import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing-module';
import { provideStore } from '@ngxs/store';
import { AuthState, DepartmentState, EmployeeState, LeaveBalanceState, LeaveCreditState, LeavePolicyState, LeaveState, LeaveTypeState, RoleState } from 'shared-state';
import { authInterceptor, API_BASE_URL } from 'shared-auth';
import { TooltipDirective } from 'shared-ui';
import { App } from './app';
import { provideSharedIcons } from 'shared-icons';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { environment } from '../environments/environment';
import { MainLayout } from './layout/main-layout/main-layout';
import { LucideDynamicIcon } from '@lucide/angular';

@NgModule({
  declarations: [App, MainLayout],
  imports: [BrowserModule, AppRoutingModule, TooltipDirective, LucideDynamicIcon],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideStore([AuthState, DepartmentState, EmployeeState, RoleState, LeaveTypeState, LeavePolicyState, LeaveBalanceState, LeaveCreditState, LeaveState]),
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
