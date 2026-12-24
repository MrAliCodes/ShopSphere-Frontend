
import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { OrderService } from '../../core/services/order';
import { Order } from '../../models/shop';
import { finalize } from 'rxjs';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe,RouterLink],
  templateUrl: './orders.html',
  styleUrl: './orders.css'
})
export class OrdersComponent implements OnInit {

  private api = inject(OrderService);
  private cdr = inject(ChangeDetectorRef);

  orders: Order[] = [];
  loading = true;
  message = '';

  get totalOrders(): number {
    return this.orders.length;
  }

  get activeOrders(): number {
    return this.orders.filter(o =>
      ['Pending', 'Processing', 'Shipped'].includes(o.status)
    ).length;
  }

  get deliveredOrders(): number {
    return this.orders.filter(o => o.status === 'Delivered').length;
  }

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.message = '';

    this.api.getMyOrders()
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (res: Order[]) => {
          this.orders = Array.isArray(res) ? res : [];
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('MY ORDERS ERROR:', err);
          this.message =
            err.error?.message ||
            'Unable to load orders. Please try again.';
          this.cdr.detectChanges();
        }
      });
  }

  getStatusClass(status: string): string {
    return (status || 'pending').toLowerCase();
  }
}
