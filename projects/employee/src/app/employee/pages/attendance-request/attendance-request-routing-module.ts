import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    title: 'My Attendance Requests',
    loadComponent: () => import('./attendance-request').then(ar => ar.AttendanceRequest),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AttendanceRequestRoutingModule {}