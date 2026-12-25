import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing-module';
import { provideStore } from '@ngxs/store';
import { DepartmentState, EmployeeState } from 'shared-state';
import { App } from './app';

@NgModule({
  declarations: [App],
  imports: [BrowserModule, AppRoutingModule],
  providers: [provideBrowserGlobalErrorListeners(), provideStore([EmployeeState, DepartmentState])],
  bootstrap: [App],
})
export class AppModule {}
