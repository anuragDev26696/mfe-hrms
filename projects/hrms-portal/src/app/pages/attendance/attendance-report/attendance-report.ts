import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ChartComponent, ApexChart, ApexNonAxisChartSeries, ApexAxisChartSeries, ApexPlotOptions, ApexDataLabels, ApexLegend, ApexXAxis, ApexYAxis, ApexStroke, ApexFill, ApexTooltip } from 'ng-apexcharts';
import { Store } from '@ngxs/store';
import {
  AttendanceMonthlySummary,
  AttendanceMonthlySummarySearchRequest,
  AttendanceReportItem,
  AttendanceReportSearchRequest,
  AttendanceStatus,
  PagedData,
} from 'shared-api';

import { AttendanceActions, AttendanceSelectors } from 'shared-state';
import { ButtonDirective, FormFieldModule, ProgressBar, SelectModule } from 'shared-ui';

type AttendanceReportTab = 'dashboard' | 'report' | 'monthly';

@Component({
  imports: [ButtonDirective, ProgressBar, FormFieldModule, SelectModule, DatePipe, ChartComponent],
  selector: 'app-attendance-report',
  styleUrl: './attendance-report.scss',
  templateUrl: './attendance-report.html',
})
export class AttendanceReport implements OnInit {
  private readonly store = inject(Store);

  readonly dashboard = this.store.selectSignal(AttendanceSelectors.dashboard);
  readonly dashboardDate = this.store.selectSignal(AttendanceSelectors.dashboardDate);
  readonly isDashboardLoading = this.store.selectSignal(AttendanceSelectors.isDashboardLoading);

  readonly report = this.store.selectSignal<PagedData<AttendanceReportItem>>(AttendanceSelectors.report);
  readonly reportFilter = this.store.selectSignal(AttendanceSelectors.reportFilter);
  readonly isReportLoading = this.store.selectSignal(AttendanceSelectors.isReportLoading);

  readonly monthlySummary = this.store.selectSignal<PagedData<AttendanceMonthlySummary>>(AttendanceSelectors.monthlySummary);
  readonly monthlySummaryFilter = this.store.selectSignal(AttendanceSelectors.monthlySummaryFilter);
  readonly isMonthlySummaryLoading = this.store.selectSignal(AttendanceSelectors.isMonthlySummaryLoading);

  readonly error = this.store.selectSignal(AttendanceSelectors.error);

  readonly activeTab = signal<AttendanceReportTab>('dashboard');

  readonly attendanceStatuses = [
    { value: AttendanceStatus.Present, label: 'Present' },
    { value: AttendanceStatus.Absent, label: 'Absent' },
    { value: AttendanceStatus.HalfDay, label: 'Half Day' },
    { value: AttendanceStatus.OnLeave, label: 'On Leave' },
    { value: AttendanceStatus.Holiday, label: 'Holiday' },
    { value: AttendanceStatus.WeeklyOff, label: 'Weekly Off' },
  ];

  dashboardDateValue = this.getToday();

  reportFilters: AttendanceReportSearchRequest = {
    fromDate: this.getMonthStart(),
    toDate: this.getToday(),
    employeeId: null,
    departmentId: null,
    status: null,
    isLate: null,
    pageNumber: 1,
    pageSize: 20,
    orderBy: 'AttendanceDate',
    orderDirection: 'desc',
  };

  monthlyFilters: AttendanceMonthlySummarySearchRequest = {
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    employeeId: null,
  };

  readonly attendanceDistributionLabels = ['Present', 'Absent', 'Half Day', 'On Leave', 'Holiday', 'Weekly Off'];
  readonly currentlyCheckedInLabels = ['Checked In'];
  readonly attendanceOverviewDataLabels: ApexDataLabels = { enabled: true };
  readonly attendanceDistributionDataLabels: ApexDataLabels = {enabled: true};
  readonly attendanceOverviewLegend: ApexLegend = { show: false };

  readonly attendanceDistributionLegend: ApexLegend = {
    position: 'bottom',
    horizontalAlign: 'center',
  };

  readonly attendanceDistributionPlotOptions: ApexPlotOptions = {
    pie: {
      donut: {
        size: '65%',
        labels: {
          show: true,
          total: {
            show: true,
            label: 'Employees',
          },
        },
      },
    },
  };


  // Attendance Overview - Bar Chart
  readonly attendanceOverviewSeries = computed<ApexAxisChartSeries>(() => {
    const data = this.dashboard();
    return [
      {
        name: 'Employees',
        data: data ? [data.present, data.absent, data.late] : [0, 0, 0],
      },
    ];
  });

  readonly attendanceOverviewChart: ApexChart = {
    type: 'bar',
    height: 320,
    toolbar: {
      show: false,
    },
  };

  readonly attendanceOverviewXAxis: ApexXAxis = {
    categories: ['Present', 'Absent', 'Late'],
  };

  readonly attendanceOverviewYAxis: ApexYAxis = {
    min: 0,
    forceNiceScale: true,
  };

  readonly attendanceOverviewPlotOptions: ApexPlotOptions = {
    bar: {
      horizontal: false,
      columnWidth: '45%',
      borderRadius: 5,
      distributed: true,
    },
  };


  // Currently Checked In - Radial Bar Chart
  readonly currentlyCheckedInSeries = computed<ApexNonAxisChartSeries>(() => {
    const data = this.dashboard();
    if (!data || data.totalEmployees === 0) return [0];
    return [Math.round((data.currentlyCheckedIn / data.totalEmployees) * 100)];
  });

  readonly currentlyCheckedInChart: ApexChart = {
    type: 'radialBar',
    height: 320,
    toolbar: {
      show: false,
    },
  };

  readonly currentlyCheckedInPlotOptions: ApexPlotOptions = {
    radialBar: {
      hollow: {
        size: '65%',
      },
      dataLabels: {
        name: {
          show: true,
          offsetY: 20,
        },
        value: {
          show: true,
          fontSize: '30px',
          offsetY: -20,
          formatter: (value: number) => `${Math.round(value)}%`,
        },
      },
    },
  };

  ngOnInit(): void {
    this.loadDashboard();
    this.searchReport();
    this.searchMonthlySummary();
  }

  setTab(tab: AttendanceReportTab): void {
    this.activeTab.set(tab);
  }

  loadDashboard(): void {
    if (!this.dashboardDateValue) {
      return;
    }

    this.store.dispatch(
      new AttendanceActions.GetDashboard(this.dashboardDateValue),
    ).subscribe();
  }

  searchReport(): void {
    if (
      !this.reportFilters.fromDate ||
      !this.reportFilters.toDate ||
      this.reportFilters.fromDate > this.reportFilters.toDate
    ) {
      return;
    }

    const payload: AttendanceReportSearchRequest = {
      ...this.reportFilters,
      pageNumber: 1,
      pageSize: this.reportFilters.pageSize ?? 20,
    };

    this.reportFilters = payload;

    this.store.dispatch(
      new AttendanceActions.GetReport(payload),
    ).subscribe();
  }

  clearReportFilters(): void {
    this.reportFilters = {
      fromDate: this.getMonthStart(),
      toDate: this.getToday(),
      employeeId: null,
      departmentId: null,
      status: null,
      isLate: null,
      pageNumber: 1,
      pageSize: 20,
      orderBy: 'AttendanceDate',
      orderDirection: 'desc',
    };

    this.searchReport();
  }

  changeReportPage(pageNumber: number): void {
    const totalPages = this.report().totalPages;
    if (pageNumber < 1 || pageNumber > totalPages || this.isReportLoading()) {
      return;
    }
    this.reportFilters.pageNumber = pageNumber;
    this.store.dispatch(new AttendanceActions.GetReport(this.reportFilters)).subscribe();
  }

  searchMonthlySummary(): void {
    const payload: AttendanceMonthlySummarySearchRequest = {
      ...this.monthlyFilters,
      year: Number(this.monthlyFilters.year),
      month: Number(this.monthlyFilters.month),
      employeeId: this.monthlyFilters.employeeId || null,
    };

    if (
      !Number.isInteger(payload.year) ||
      payload.year < 1900 ||
      payload.year > 2100 ||
      !Number.isInteger(payload.month) ||
      payload.month < 1 ||
      payload.month > 12
    ) {
      return;
    }

    this.monthlyFilters = payload;

    this.store.dispatch(new AttendanceActions.GetMonthlySummary(payload)).subscribe();
  }

  getStatusLabel(status: AttendanceStatus): string {
    return this.attendanceStatuses.find((item) => item.value === status)?.label ?? 'Unknown';
  }

  getStatusClass(status: AttendanceStatus): string {
    switch (status) {
      case AttendanceStatus.Present:
        return 'status-present';
      case AttendanceStatus.Absent:
        return 'status-absent';
      case AttendanceStatus.HalfDay:
        return 'status-half-day';
      case AttendanceStatus.OnLeave:
        return 'status-leave';
      case AttendanceStatus.Holiday:
        return 'status-holiday';
      case AttendanceStatus.WeeklyOff:
        return 'status-weekly-off';
      default:
        return '';
    }
  }

  formatMinutes(minutes: number | null | undefined): string {
    if (minutes == null || minutes <= 0) {
      return '0h 0m';
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}m`;
  }

  formatDays(value: number | null | undefined): string {
    if (value == null || !Number.isFinite(value)) {
      return '0';
    }
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 1,
    }).format(value);
  }

  private getToday(): string {
    const today = new Date();
    return this.toDateString(today);
  }

  private getMonthStart(): string {
    const today = new Date();
    return this.toDateString(new Date(today.getFullYear(), today.getMonth(), 1));
  }

  private toDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // Attendance Distribution - Donut Chart
  readonly attendanceDistributionSeries = computed<ApexNonAxisChartSeries>(() => {
    const data = this.dashboard();
    if (!data) {
      return [0, 0, 0, 0, 0, 0];
    }
    return [data.present, data.absent, data.halfDay, data.onLeave, data.holiday, data.weeklyOff];
  });

  readonly attendanceDistributionChart: ApexChart = {
    type: 'donut',
    height: 320,
    toolbar: {
      show: false,
    },
  };
}
