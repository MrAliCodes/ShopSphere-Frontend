
import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import {
  CommonModule,
  CurrencyPipe,
  DatePipe
} from '@angular/common';

import { RouterLink } from '@angular/router';

import {
  Subscription,
  timer,
  exhaustMap,
  catchError,
  of
} from 'rxjs';

import { DashboardService } from '../../../core/services/dashboard';
import { SidebarComponent } from '../../../shared/sidebar/sidebar';
import { DashboardStats } from '../../../models/shop';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    CurrencyPipe,
    DatePipe,
    RouterLink,
    SidebarComponent
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class AdminDashboardComponent implements OnInit, OnDestroy {

  private api = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);

  private refreshSubscription?: Subscription;

  data?: DashboardStats;

  loading = false;
  message = '';
  lastUpdated: Date | null = null;

  ngOnInit(): void {
    this.startAutoRefresh();
  }

  startAutoRefresh(): void {

    this.loading = true;

    this.refreshSubscription = timer(0, 5000)
      .pipe(
        exhaustMap(() =>
          this.api.getStatistics().pipe(
            catchError(err => {

              console.error('Dashboard API Error:', err);

              this.handleError(err);

              return of(null);
            })
          )
        )
      )
      .subscribe(res => {

        if (!res) {
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }

        this.data = {
          ...res,
          recentOrders: res.recentOrders || []
        };

        this.lastUpdated = new Date();

        this.loading = false;
        this.message = '';

        this.cdr.detectChanges();

      });
  }

  loadDashboard(): void {

    if (this.loading) return;

    this.loading = true;
    this.message = '';

    this.api.getStatistics().subscribe({

      next: res => {

        this.data = {
          ...res,
          recentOrders: res.recentOrders || []
        };

        this.lastUpdated = new Date();

        this.loading = false;

        this.cdr.detectChanges();
      },

      error: err => {

        this.loading = false;

        this.handleError(err);

        this.cdr.detectChanges();
      }
    });
  }

  private handleError(err: any): void {

    if (err.status === 401) {
      this.message = 'Session expired. Please login again.';
    }
    else if (err.status === 403) {
      this.message = 'Access denied. Admin role is required.';
    }
    else {
      this.message =
        err.error?.message ||
        err.error?.title ||
        'Unable to load dashboard data.';
    }

    this.loading = false;
  }

  ngOnDestroy(): void {
    this.refreshSubscription?.unsubscribe();
  }
}
