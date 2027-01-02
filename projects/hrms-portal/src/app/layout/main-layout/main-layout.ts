import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BreakpointObserver } from '@angular/cdk/layout'
import { Store } from '@ngxs/store';
import { AuthActions, AuthSelectors } from 'shared-state';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { UserPermissions } from 'shared-api';

interface NavItem {
  id: string;
  label: string;
  icon: string;
  route?: string;
  permission?: string;
  children?: NavItem[];
}

@Component({
  selector: 'app-main-layout',
  standalone: false,
  styleUrl: './main-layout.scss',
  templateUrl: './main-layout.html',
})
export class MainLayout {
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly store = inject(Store);
  private readonly router = inject(Router);

  readonly permissions = this.store.selectSignal(AuthSelectors.permissions);  
  readonly user = this.store.selectSignal(AuthSelectors.user);

  readonly isTablet = signal(false);
  readonly isMobile = signal(false);
  readonly desktopCollapsed = signal(false);
  readonly sidebarOpen = signal(true);
  readonly expandedMenus = signal<string[]>([]);
  readonly activeFlyout = signal<string | null>(null);

  readonly isSmallScreen = computed(() => this.isTablet() || this.isMobile());
  readonly isIconOnly = computed(() => this.isTablet() || this.desktopCollapsed());

  private item = (id: string, label: string, icon: string, route: string, permission?: string) => ({id, icon, label, route, permission});
  readonly menuItems: NavItem[] = [
    this.item('dashboard', 'Dashboard', 'layout-dashboard',' /'),
    this.item('employees', 'Employees', 'users','/employees', UserPermissions.EmployeeView),
    this.item('departments', 'Departments', 'building-2', '/departments', UserPermissions.DepartmentView),
    this.item('leaves', 'My Leaves', 'calendar-days', '/employee/leaves'),
    this.item('attendance', 'My Attendance', 'clock', '/employee/attendance'),
    this.item('attendance-reports', 'Attendance Reports', 'chart-no-axes-combined', '/attendance-reports', UserPermissions.AttendanceViewAll),
    this.item('attendance-requests', 'Attendance Requests', 'clipboard-list', '/employee/attendance-requests'),
    this.item('attendance-management', 'Attendance Management', 'clipboard-check', '/attendance', UserPermissions.AttendanceViewAll),
    this.item('shifts', 'Shifts', 'clock', '/shifts', UserPermissions.ShiftView),
    this.item('shift-assignments', 'Shift Assignments', 'calendar-clock', '/shift-assignments', UserPermissions.ShiftAssignmentView),
    this.item('shift-roster', 'Shift Roster', 'calendar-days', '/shift-roster', UserPermissions.ShiftAssignmentView),
    this.item('shift-change-requests', 'My Shift Change Requests', 'calendar-clock', '/employee/shift-change-requests', UserPermissions.ShiftChangeRequestViewOwn),
    {
      id: 'administration',
      label: 'Administration',
      icon: 'settings',
      children: [
        this.item('roles', 'Roles & Permissions', 'shield-check', '/roles', UserPermissions.RoleView),
        this.item('religions', 'Religion Master', 'users-round', '/religions', UserPermissions.HolidayManage),
        this.item('holidays', 'Holiday Management', 'calendar-check', '/holidays', UserPermissions.HolidayManage),
        this.item('leave-types', 'Leave Types', 'calendar-days', '/leave-types'),
        this.item('leave-policies', 'Leave Policies', 'calendar-cog', '/leave-policies', UserPermissions.LeavePolicyManage),
        this.item('leave-balances', 'Leave Balances', 'wallet', '/leave-balances', UserPermissions.LeaveBalanceManage),
        this.item('shift-change-requests', 'Shift Change Requests', 'clipboard-check', '/shift-change-requests', UserPermissions.ShiftChangeRequestViewAll),
      ],
    },
  ];

  readonly visibleMenuItems = computed(() => {
    const permissions = this.permissions();

    const filterItems = (items: NavItem[]): NavItem[] => items.filter((item) => !item.permission || permissions.includes(item.permission))
    .map((item) => ({
      ...item,
      children: item.children ? filterItems(item.children) : undefined,
    }))
    .filter((item) => !item.children || item.children.length > 0);

    return filterItems(this.menuItems);
  });

  readonly activeFlyoutItem = computed(() => {
    const activeId = this.activeFlyout();
    if (!activeId) return null;
    return this.visibleMenuItems().find(item => item.id === activeId && !!item.children?.length) ?? null;
  });

  readonly userInitials = computed(() => {
    const name = this.user()?.name?.trim();
    if (!name) return 'U';
    return name.split(/\s+/).slice(0, 2).map(part => part.charAt(0).toUpperCase()).join('');
  });

  logout(): void {
    this.store.dispatch(new AuthActions.Logout()).subscribe(() => {
      this.router.navigateByUrl('/login');
    });
  }

  constructor() {
    this.breakpointObserver.observe([
      '(max-width: 767.98px)',
      '(min-width: 768px) and (max-width: 1023.98px)',
    ])
    .pipe(takeUntilDestroyed())
    .subscribe((result) => {
      const mobile = result.breakpoints['(max-width: 767.98px)'];
      const tablet = result.breakpoints['(min-width: 768px) and (max-width: 1023.98px)'];

      this.isMobile.set(mobile);
      this.isTablet.set(tablet);

      this.activeFlyout.set(null);
      this.expandedMenus.set([]);

      if (mobile || tablet) {
        this.sidebarOpen.set(false);
      } else {
        this.sidebarOpen.set(true);
      }
    });
  }

  toggleSidebar(): void {
    if (this.isSmallScreen()) {
      this.sidebarOpen.update((open) => !open);
      this.activeFlyout.set(null);
      return;
    }

    this.desktopCollapsed.update((collapsed) => !collapsed);
    this.activeFlyout.set(null);
    this.expandedMenus.set([]);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
    this.activeFlyout.set(null);
  }

  toggleMenu(item: NavItem): void {
    if (!item.children?.length) {
      return;
    }

    if (this.isIconOnly()) {
      this.activeFlyout.update((active) => active === item.id ? null : item.id);
      return;
    }

    this.expandedMenus.update((items) =>
      items.includes(item.id) ? items.filter((id) => id !== item.id) : [...items, item.id]
    );
  }

  isMenuExpanded(id: string): boolean {
    return this.expandedMenus().includes(id);
  }

  isFlyoutOpen(id: string): boolean {
    return this.activeFlyout() === id;
  }

  onNavigation(): void {
    if (this.isSmallScreen()) {
      this.closeSidebar();
    }

    this.activeFlyout.set(null);
  }

  closeFlyout(): void {
    this.activeFlyout.set(null);
  }
}
