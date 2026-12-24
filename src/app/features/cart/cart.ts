
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { timeout } from 'rxjs';

import { CartService } from '../../core/services/cart';
import { Cart } from '../../models/shop';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class CartComponent implements OnInit {

  private api = inject(CartService);
  private cdr = inject(ChangeDetectorRef);

  private readonly apiOrigin = new URL(environment.apiUrl).origin;

  readonly fallbackImage =
    'https://placehold.co/180x180?text=ShopSphere';

  cart: Cart = {
    items: [],
    total: 0
  };

  loading = false;
  updating = false;
  removingId: number | null = null;
  clearing = false;

  message = '';
  messageType: 'error' | 'success' = 'error';

  ngOnInit(): void {
    this.load();
  }

  // Convert database image path into a complete URL
  private resolveImageUrl(path: any): string {

    if (!path || typeof path !== 'string') {
      return this.fallbackImage;
    }

    const imagePath = path.trim();

    if (!imagePath) {
      return this.fallbackImage;
    }

    try {

      // Already a complete URL
      if (
        imagePath.startsWith('https://') ||
        imagePath.startsWith('http://')
      ) {
        return imagePath;
      }

      // Relative image path
      return new URL(
        imagePath,
        `${this.apiOrigin}/`
      ).href;

    } catch (error) {

      console.error('Invalid cart image URL:', imagePath);

      return this.fallbackImage;
    }
  }

  // Read image from different possible API response structures
  private getProductImage(item: any): string {

    const image =
      item.imageUrl ??
      item.ImageUrl ??
      item.productImageUrl ??
      item.ProductImageUrl ??

      item.product?.imageUrl ??
      item.product?.ImageUrl ??

      item.Product?.imageUrl ??
      item.Product?.ImageUrl ??

      item.product?.images?.[0]?.imageUrl ??
      item.Product?.Images?.[0]?.ImageUrl ??

      item.product?.images?.[0]?.ImageUrl ??
      item.Product?.Images?.[0]?.imageUrl ??
      '';

    return this.resolveImageUrl(image);
  }

  // Image loading error
  onImageError(item: any): void {

    if (item.imageUrl !== this.fallbackImage) {

      console.error(
        'Cart image failed:',
        item.imageUrl
      );

      item.imageUrl = this.fallbackImage;

      this.cdr.markForCheck();
    }
  }

  load(): void {

    this.loading = true;
    this.message = '';

    this.cdr.markForCheck();

    this.api.getCart().pipe(
      timeout(15000)
    ).subscribe({

      next: (res: any) => {

        console.log('CART API RESPONSE:', res);

        const responseItems =
          res?.items ??
          res?.Items ??
          [];

        this.cart = {

          items: responseItems.map((item: any) => {

            const mappedItem = {

              id: Number(item.id ?? item.Id),

              productId: Number(
                item.productId ??
                item.ProductId ??
                item.product?.id ??
                item.Product?.Id ??
                0
              ),

              productName:
                item.productName ??
                item.ProductName ??
                item.product?.name ??
                item.product?.Name ??
                item.Product?.Name ??
                item.Product?.name ??
                'Product',

              imageUrl: this.getProductImage(item),

              price: Number(
                item.price ??
                item.Price ??
                item.product?.price ??
                item.Product?.Price ??
                0
              ),

              quantity: Number(
                item.quantity ??
                item.Quantity ??
                1
              ),

              subtotal: Number(
                item.subtotal ??
                item.Subtotal ??
                0
              )

            };

            console.log(
              'CART PRODUCT IMAGE:',
              mappedItem.productName,
              mappedItem.imageUrl
            );

            return mappedItem;
          }),

          total: Number(
            res?.total ??
            res?.Total ??
            0
          )
        };

        this.loading = false;

        this.cdr.detectChanges();
      },

      error: (err) => {

        console.error('CART LOAD ERROR:', err);

        this.loading = false;

        if (err.status === 401) {

          this.message = 'Please login to view your cart.';

        } else if (err.status === 403) {

          this.message = 'Customer account access is required.';

        } else if (err.status === 0) {

          this.message = 'Cannot connect to API.';

        } else if (err.name === 'TimeoutError') {

          this.message = 'Cart request timed out.';

        } else {

          this.message =
            err.error?.message ||
            `Unable to load cart. Error: ${err.status}`;
        }

        this.messageType = 'error';

        this.cdr.detectChanges();
      }
    });
  }

  update(id: number, quantity: number): void {

    if (quantity < 1 || this.updating) return;

    this.updating = true;
    this.message = '';

    this.cdr.markForCheck();

    this.api.update(id, quantity).subscribe({

      next: () => {

        this.updating = false;

        this.message = 'Cart quantity updated successfully.';
        this.messageType = 'success';

        this.load();
      },

      error: (err) => {

        this.updating = false;

        this.message =
          err.error?.message ||
          'Unable to update quantity.';

        this.messageType = 'error';

        this.cdr.detectChanges();
      }
    });
  }

  remove(id: number): void {

    if (this.removingId !== null) return;

    this.removingId = id;
    this.message = '';

    this.cdr.markForCheck();

    this.api.remove(id).subscribe({

      next: () => {

        this.removingId = null;

        this.message = 'Product removed from cart.';
        this.messageType = 'success';

        this.load();
      },

      error: (err) => {

        this.removingId = null;

        this.message =
          err.error?.message ||
          'Unable to remove item.';

        this.messageType = 'error';

        this.cdr.detectChanges();
      }
    });
  }

  clear(): void {

    if (!this.cart.items.length || this.clearing) return;

    if (!confirm('Are you sure you want to clear your cart?')) {
      return;
    }

    this.clearing = true;

    this.cdr.markForCheck();

    this.api.clear().subscribe({

      next: () => {

        this.clearing = false;

        this.message = 'Your cart has been cleared.';
        this.messageType = 'success';

        this.load();
      },

      error: (err) => {

        this.clearing = false;

        this.message =
          err.error?.message ||
          'Unable to clear cart.';

        this.messageType = 'error';

        this.cdr.detectChanges();
      }
    });
  }

  get totalItems(): number {

    return this.cart.items.reduce(
      (sum, item) => sum + item.quantity,
      0
    );
  }
}
