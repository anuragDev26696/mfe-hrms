
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Leaves } from './leaves';


const routes: Routes = [
  {
    path: '',
    title: 'My Leave',
    loadComponent: () => import('./leaves').then(ll => ll.Leaves),
  },
  {
    path: ':id',
    title: 'Leave Request Details',
    loadComponent: () => import('./leave-detail-page/leave-detail-page').then(ld => ld.LeaveDetailPage),
  },
  {
    path: 'balance',
    title: 'My Leave Balance',
    loadComponent: () => import('./my-leave-balance-page/my-leave-balance-page').then(lb => lb.MyLeaveBalancePage),
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LeaveRoutingModule {}
