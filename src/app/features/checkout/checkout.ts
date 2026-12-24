
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { OrderService } from '../../core/services/order';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class CheckoutComponent {

  private api = inject(OrderService);
  private router = inject(Router);

  shippingAddress = '';
  phoneNumber = '';
  couponCode = '';

  loading = false;
  message = '';
  messageType: 'success' | 'error' = 'error';

  placeOrder(): void {

    if (this.loading) return;

    if (!this.shippingAddress.trim() || !this.phoneNumber.trim()) {
      this.message = 'Please complete shipping information.';
      this.messageType = 'error';
      return;
    }

    const phone = this.phoneNumber.trim();

    if (!/^(\+92|0)?3[0-9]{9}$/.test(phone)) {
      this.message = 'Please enter a valid Pakistani mobile number.';
      this.messageType = 'error';
      return;
    }

    const payload = {
      shippingAddress: this.shippingAddress.trim(),
      phoneNumber: phone,
      paymentMethod: 'CashOnDelivery' as const,
      ...(this.couponCode.trim()
        ? { couponCode: this.couponCode.trim() }
        : {})
    };

    this.loading = true;
    this.message = '';

    this.api.checkout(payload).subscribe({

      next: (res: any) => {
        console.log('ORDER SUCCESS:', res);

        this.loading = false;
        this.messageType = 'success';

        this.router.navigate(['/orders']);
      },

      error: (err) => {
        this.loading = false;

        console.error('CHECKOUT STATUS:', err.status);
        console.error('BACKEND RESPONSE:', err.error);

        const backendMessage =
          err.error?.message ||
          err.error?.title ||
          (err.error?.errors
            ? Object.values(err.error.errors).flat().join(' ')
            : null);

        this.message =
          backendMessage || 'Checkout failed. Please try again.';

        this.messageType = 'error';
      }
    });
  }
}
