import { Component, computed, inject, signal } from '@angular/core';
import { AuthActions, AuthSelectors } from 'shared-state';
import { ActiveSession, PagedData, SessionSearchDto } from 'shared-api';
import { ButtonDirective } from 'shared-ui';
import { Store } from '@ngxs/store';
import { DatePipe, NgClass } from '@angular/common';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  selector: 'app-sessions',
  imports: [NgClass, DatePipe, LucideDynamicIcon, ButtonDirective],
  styleUrl: './sessions.scss',
  templateUrl: './sessions.html',
})
export class Sessions {
  private readonly store = inject(Store);

  readonly rawSessions = this.store.selectSignal(AuthSelectors.sessions);
  readonly isLoading = this.store.selectSignal(AuthSelectors.isSessionsLoading);
  readonly error = this.store.selectSignal(AuthSelectors.sessionsError);
  readonly revokingSessionId = this.store.selectSignal(AuthSelectors.revokingSessionId);

  readonly sessions = computed(() => this.rawSessions() as PagedData<ActiveSession> | null);

  readonly filter = signal<SessionSearchDto>({
    pageNumber: 1,
    pageSize: 10,
    orderBy: 'lastUsedAt',
    orderDirection: 'desc',
  });

  readonly pageNumbers = computed(() => {
    const totalPages = this.sessions()?.totalPages ?? 0;
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  });

  ngOnInit(): void {
    this.loadSessions();
  }

  loadSessions(): void {
    this.store.dispatch(new AuthActions.FetchSessions(this.filter())).subscribe();
  }

  goToPage(pageNumber: number): void {
    const totalPages = this.sessions()?.totalPages ?? 0;

    if (pageNumber < 1 || pageNumber > totalPages) {
      return;
    }

    this.filter.update(filter => ({
      ...filter,
      pageNumber,
    }));

    this.loadSessions();
  }

  changePageSize(pageSize: number): void {
    this.filter.update(filter => ({
      ...filter,
      pageNumber: 1,
      pageSize,
    }));

    this.loadSessions();
  }

  isActive(session: ActiveSession): boolean {
    return session.status?.toLowerCase() === 'active';
  }

  revokeSession(session: ActiveSession): void {
    if (!this.isActive(session)) {
      return;
    }

    const isCurrentSession = session.isCurrentSession;

    const message = isCurrentSession
      ? 'You are about to revoke your current session. You will be logged out. Continue?'
      : `Revoke the session for ${session.deviceName || 'this device'}?`;

    if (!window.confirm(message)) {
      return;
    }

    this.store.dispatch(
      new AuthActions.RevokeSession(session.id),
    ).subscribe({
      next: () => {
        if (isCurrentSession) {
          this.store.dispatch(new AuthActions.Logout()).subscribe();
        }
      },
    });
  }

  getDeviceName(session: ActiveSession): string {
    return session.deviceName || 'Unknown device';
  }

  getBrowserInfo(session: ActiveSession): string {
    return session.userAgent || 'Browser information unavailable';
  }

  getInitials(name: string | null | undefined): string {
    if (!name?.trim()) {
      return 'U';
    }
    return name.trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0).toUpperCase()).join('');
  }
}
