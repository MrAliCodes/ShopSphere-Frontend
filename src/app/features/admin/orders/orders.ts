
import {
  Component,
  OnInit,
  OnDestroy,
  inject
} from '@angular/core';

import {
  CommonModule,
  CurrencyPipe,
  DatePipe
} from '@angular/common';

import { FormsModule } from '@angular/forms';

import {
  Subscription,
  interval,
  startWith,
  switchMap,
  catchError,
  of
} from 'rxjs';

import { OrderService } from '../../../core/services/order';
import { Order } from '../../../models/shop';
import { SidebarComponent } from '../../../shared/sidebar/sidebar';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [
    CommonModule,
    CurrencyPipe,
    DatePipe,
    FormsModule,
    SidebarComponent
  ],
  templateUrl: './orders.html',
  styleUrl: './orders.css'
})
export class AdminOrdersComponent implements OnInit, OnDestroy {

  private api = inject(OrderService);

  private refreshSubscription?: Subscription;

  orders: (Order & { newStatus: string })[] = [];

  loading = false;
  message = '';
  messageType: 'success' | 'error' = 'success';

  search = '';
  filterStatus = 'All';

  savingId: number | null = null;
  deletingId: number | null = null;

  statuses = [
    'Pending',
    'Processing',
    'Shipped',
    'Delivered',
    'Cancelled'
  ];

  // INITIAL LOAD + AUTOMATIC REFRESH
  ngOnInit(): void {
    this.loading = true;

    this.refreshSubscription = interval(5000)
      .pipe(
        startWith(0),
        switchMap(() =>
          this.api.getAll().pipe(
            catchError(err => {
              console.error('Orders API Error:', err);

              if (this.orders.length === 0) {
                this.message =
                  err.error?.message || 'Unable to load orders.';

                this.messageType = 'error';
              }

              return of(null);
            })
          )
        )
      )
      .subscribe(res => {
        this.loading = false;

        if (res !== null) {
          this.orders = res.map(o => ({
            ...o,
            newStatus: o.status
          }));
        }
      });
  }

  // SEARCH + STATUS FILTER
  get filteredOrders() {
    return this.orders.filter(order => {
      const term = this.search.toLowerCase().trim();

      const matchesSearch =
        !term ||
        order.orderNumber?.toLowerCase().includes(term) ||
        order.user?.fullName?.toLowerCase().includes(term) ||
        order.user?.email?.toLowerCase().includes(term);

      const matchesStatus =
        this.filterStatus === 'All' ||
        order.status === this.filterStatus;

      return matchesSearch && matchesStatus;
    });
  }

  // STATISTICS
  get totalOrders(): number {
    return this.orders.length;
  }

  get pendingCount(): number {
    return this.orders.filter(x => x.status === 'Pending').length;
  }

  get processingCount(): number {
    return this.orders.filter(x => x.status === 'Processing').length;
  }

  get shippedCount(): number {
    return this.orders.filter(x => x.status === 'Shipped').length;
  }

  get deliveredCount(): number {
    return this.orders.filter(x => x.status === 'Delivered').length;
  }

  get cancelledCount(): number {
    return this.orders.filter(x => x.status === 'Cancelled').length;
  }

  get totalRevenue(): number {
    return this.orders
      .filter(x => x.paymentStatus === 'Paid')
      .reduce((sum, x) => sum + Number(x.totalAmount || 0), 0);
  }

  // MANUAL REFRESH
  load(): void {
    this.loading = true;

    this.api.getAll().subscribe({
      next: res => {
        this.orders = res.map(o => ({
          ...o,
          newStatus: o.status
        }));

        this.loading = false;
      },
      error: err => {
        this.loading = false;
        this.messageType = 'error';

        this.message =
          err.error?.message ||
          (err.status === 403
            ? 'Admin access required.'
            : 'Unable to load orders.');

        console.error('Orders API:', err);
      }
    });
  }

  // UPDATE ORDER STATUS
  update(order: Order & { newStatus: string }): void {
    if (order.newStatus === order.status) {
      this.message = 'Please select a different status.';
      this.messageType = 'error';
      return;
    }

    this.savingId = order.id;
    this.message = '';

    this.api.updateStatus(order.id, order.newStatus)
      .subscribe({
        next: () => {
          order.status = order.newStatus;
          this.savingId = null;

          this.message = 'Order status updated successfully.';
          this.messageType = 'success';

          this.load();
        },
        error: err => {
          this.savingId = null;
          order.newStatus = order.status;

          this.message =
            err.error?.message || 'Status update failed.';

          this.messageType = 'error';
          console.error('Status Update Error:', err);
        }
      });
  }

  // DELETE ANY ORDER INCLUDING DELIVERED
 
deleteOrder(order: Order & { newStatus: string }): void {

  const confirmed = window.confirm(
    `Are you sure you want to permanently delete order ${order.orderNumber}?`
  );

  if (!confirmed) return;

  this.deletingId = order.id;
  this.message = '';

  this.api.deleteOrder(order.id).subscribe({

    next: (res: any) => {

      // Immediately remove deleted order
      this.orders = this.orders.filter(
        x => x.id !== order.id
      );

      this.deletingId = null;

      this.message =
        res?.message || 'Order deleted successfully.';

      this.messageType = 'success';

      // Reload actual orders from database
      this.load();

    },

    error: err => {

      this.deletingId = null;

      this.message =
        err.error?.message || 'Unable to delete order.';

      this.messageType = 'error';

      console.error('Delete Order Error:', err);
    }
  });
}


  // STATUS CSS CLASS
  getStatusClass(status: string): string {
    return (status || '').toLowerCase();
  }

  // CLEANUP
  ngOnDestroy(): void {
    this.refreshSubscription?.unsubscribe();
  }
}
