
import {
  Component,
  inject,
  OnInit,
  OnDestroy,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  Router,
  RouterLink,
  RouterLinkActive,
  NavigationEnd
} from '@angular/router';

import {
  filter,
  Subscription,
  interval,
  startWith,
  exhaustMap,
  catchError,
  of,
  timeout,
  finalize
} from 'rxjs';

import { AuthService } from '../../core/services/auth';
import { CartService } from '../../core/services/cart';

import {
  NotificationService,
  Notification as ShopNotification
} from '../../core/services/notification';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class NavbarComponent implements OnInit, OnDestroy {

  auth = inject(AuthService);

  private router = inject(Router);
  private cartService = inject(CartService);
  private notificationService = inject(NotificationService);
  private cdr = inject(ChangeDetectorRef);

  menuOpen = false;
  notificationOpen = false;

  cartCount$ = this.cartService.cartCount$;

  notifications: ShopNotification[] = [];

  unreadCount = 0;

  notificationLoading = false;
  notificationError = false;
  markingAll = false;

  private routerSubscription?: Subscription;
  private notificationSubscription?: Subscription;

  ngOnInit(): void {

    // Initial cart loading
    if (this.auth.isLoggedIn()) {
      this.cartService.refreshCount();
    }

    // Navigation updates
    this.routerSubscription = this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe(() => {

        this.menuOpen = false;
        this.notificationOpen = false;

        if (this.auth.isLoggedIn()) {
          this.cartService.refreshCount();
        } else {
          this.cartService.resetCount();
        }

        this.cdr.markForCheck();
      });

    // Admin notifications
    if (this.auth.isAdmin()) {
      this.startNotificationUpdates();
    }
  }

  get user() {
    return this.auth.getUser();
  }

  // =====================================
  // AUTOMATIC NOTIFICATION UPDATES
  // =====================================

  startNotificationUpdates(): void {

    // Prevent duplicate polling
    this.stopNotificationUpdates();

    let firstRequest = true;

    this.notificationLoading = true;
    this.notificationError = false;

    this.notificationSubscription = interval(5000)
      .pipe(

        startWith(0),

        // Do not cancel an existing request
        exhaustMap(() => {

          if (firstRequest) {
            this.notificationLoading = true;
          }

          return this.notificationService
            .getNotifications()
            .pipe(

              timeout({ first: 12000 }),

              catchError(error => {

                console.error(
                  'Notification Loading Error:',
                  error
                );

                this.notificationError = true;

                return of(null);
              }),

              finalize(() => {

                firstRequest = false;
                this.notificationLoading = false;

                this.cdr.markForCheck();
              })
            );
        })
      )
      .subscribe(res => {

        if (res !== null) {

          // Always maintain an array
          this.notifications = Array.isArray(res)
            ? res
            : [];

          // Calculate unread notifications
          this.unreadCount = this.notifications.filter(
            notification => !notification.isRead
          ).length;

          this.notificationError = false;
        }

        this.cdr.markForCheck();
      });
  }

  // =====================================
  // STOP NOTIFICATION POLLING
  // =====================================

  stopNotificationUpdates(): void {

    this.notificationSubscription?.unsubscribe();

    this.notificationSubscription = undefined;
  }

  // =====================================
  // OPEN / CLOSE NOTIFICATIONS
  // =====================================

  toggleNotifications(): void {

    this.notificationOpen = !this.notificationOpen;

    // No duplicate API request here.
    // Notifications are already loaded automatically.

    this.cdr.markForCheck();
  }

  closeNotifications(): void {

    this.notificationOpen = false;

    this.cdr.markForCheck();
  }

  // =====================================
  // MARK SINGLE NOTIFICATION AS READ
  // =====================================

  openNotification(notification: ShopNotification): void {

    if (notification.isRead) {

      this.notificationOpen = false;

      this.router.navigate(['/admin/orders']);

      return;
    }

    this.notificationService
      .markAsRead(notification.id)
      .subscribe({

        next: () => {

          notification.isRead = true;

          this.unreadCount = this.notifications.filter(
            item => !item.isRead
          ).length;

          this.notificationOpen = false;

          this.cdr.markForCheck();

          this.router.navigate(['/admin/orders']);
        },

        error: error => {

          console.error(
            'Mark Notification Error:',
            error
          );

          this.notificationOpen = false;

          this.cdr.markForCheck();
        }
      });
  }

  // =====================================
  // MARK ALL AS READ
  // =====================================

  markAllAsRead(): void {

    if (this.unreadCount === 0 || this.markingAll) {
      return;
    }

    this.markingAll = true;

    this.notificationService
      .markAllAsRead()
      .pipe(
        finalize(() => {

          this.markingAll = false;

          this.cdr.markForCheck();
        })
      )
      .subscribe({

        next: () => {

          this.notifications = this.notifications.map(
            notification => ({
              ...notification,
              isRead: true
            })
          );

          this.unreadCount = 0;

          this.cdr.markForCheck();
        },

        error: error => {

          console.error(
            'Mark All Notifications Error:',
            error
          );
        }
      });
  }

  // =====================================
  // LOGOUT
  // =====================================

  logout(): void {

    this.menuOpen = false;
    this.notificationOpen = false;

    this.stopNotificationUpdates();

    this.cartService.resetCount();

    this.auth.logout();
  }

  // =====================================
  // CLOSE MENU
  // =====================================

  closeMenu(): void {

    this.menuOpen = false;
    this.notificationOpen = false;

  }

  // =====================================
  // DESTROY
  // =====================================

  ngOnDestroy(): void {

    this.routerSubscription?.unsubscribe();

    this.stopNotificationUpdates();
  }
}
