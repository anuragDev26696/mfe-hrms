import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngxs/store';
import { LeaveActions, LeaveSelectors } from 'shared-state';
import { LeaveApprovalAction, LeaveRequestStatus } from 'shared-api';
import { DatePipe, NgClass } from '@angular/common';
import { ButtonDirective, FormFieldModule, ProgressBar } from 'shared-ui';

@Component({
  imports: [NgClass, DatePipe, ButtonDirective, ProgressBar],
  selector: 'app-leave-detail-page',
  styleUrl: './leave-detail-page.scss',
  templateUrl: './leave-detail-page.html',
})
export class LeaveDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(Store);

  readonly application = this.store.selectSignal(LeaveSelectors.selectedApplication);
  readonly isLoading = this.store.selectSignal(LeaveSelectors.isLoading);
  readonly error = this.store.selectSignal(LeaveSelectors.error);

  readonly status = LeaveRequestStatus;
  readonly approvalAction = LeaveActions;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (Number.isInteger(id) && id > 0) {
      this.store.dispatch(new LeaveActions.GetById(id));
    }
  }

  getStatusLabel(value: LeaveRequestStatus): string {
    return status[value];
  }

  getActionLabel(value: LeaveApprovalAction): string {
    return LeaveApprovalAction[value];
  }
}
