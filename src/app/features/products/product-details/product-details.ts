
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule, CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { ProductService } from '../../../core/services/product';
import { CartService } from '../../../core/services/cart';
import { Product } from '../../../models/shop';
import { environment } from '../../../../environments/environment';

interface ProductDetails extends Product {
  categoryName?: string;
  images?: { id: number; imageUrl: string }[];
}

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, RouterLink],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css'
})
export class ProductDetailsComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private api = inject(ProductService);
  private cart = inject(CartService);
  private cdr = inject(ChangeDetectorRef);

  product: ProductDetails | null = null;

  loading = true;
  addingToCart = false;

  message = '';
  messageType: 'success' | 'error' = 'success';

  readonly fallbackImage =
    'https://placehold.co/600x500/F0EFE8/596A50?text=ShopSphere';

  private readonly apiOrigin =
    new URL(environment.apiUrl).origin;

  ngOnInit(): void {

    this.route.paramMap.subscribe(params => {

      const id = Number(params.get('id'));

      if (!Number.isInteger(id) || id <= 0) {

        this.product = null;
        this.loading = false;
        this.message = 'Invalid product ID.';
        this.messageType = 'error';

        this.cdr.detectChanges();
        return;
      }

      this.loadProduct(id);

    });

  }

  loadProduct(id: number): void {

    this.loading = true;
    this.product = null;
    this.message = '';

    this.cdr.detectChanges();

    this.api.getById(id).subscribe({

      next: (res: Product) => {

        console.log('PRODUCT DETAILS:', res);

        if (!res || !res.id) {

          this.product = null;
          this.message = 'Product not found.';
          this.messageType = 'error';

        } else {

          this.product = res as ProductDetails;

          console.log('PRODUCT NAME:', this.product.name);
          console.log('PRODUCT PRICE:', this.product.price);
          console.log('PRODUCT CATEGORY:', this.product.categoryName);
          console.log('PRODUCT IMAGE:', this.image);

        }

        this.loading = false;
        this.cdr.detectChanges();

      },

      error: (err) => {

        console.error('PRODUCT DETAILS ERROR:', err);

        this.product = null;
        this.loading = false;

        this.message =
          err.error?.message ||
          'Unable to load product details.';

        this.messageType = 'error';

        this.cdr.detectChanges();

      }

    });

  }

  private isProductPageUrl(url: string): boolean {

    try {

      const parsed = new URL(url);
      const path = parsed.pathname.toLowerCase();

      const extensions = [
        '.jpg', '.jpeg', '.png',
        '.webp', '.gif', '.avif', '.svg'
      ];

      if (extensions.some(ext => path.endsWith(ext))) {
        return false;
      }

      return (
        path.includes('/products/') ||
        path.includes('/product/') ||
        path.endsWith('.html')
      );

    } catch {

      return true;

    }

  }

  get image(): string {

    if (!this.product) {
      return this.fallbackImage;
    }

    const candidates = [
      this.product.imageUrl,
      ...(this.product.images || []).map(x => x.imageUrl)
    ];

    for (const candidate of candidates) {

      if (!candidate?.trim()) {
        continue;
      }

      try {

        let path = candidate.trim().replace(/\\/g, '/');

        let finalUrl: string;

        if (/^https?:\/\//i.test(path)) {

          finalUrl = path;

        } else {

          path = path.replace(/^\/?wwwroot\//i, '');

          finalUrl = new URL(
            path.replace(/^\/+/, ''),
            this.apiOrigin + '/'
          ).href;

        }

        if (this.isProductPageUrl(finalUrl)) {
          continue;
        }

        return finalUrl;

      } catch (error) {

        console.error('IMAGE URL ERROR:', error);

      }

    }

    return this.fallbackImage;

  }

  onImageError(event: Event): void {

    const img = event.target as HTMLImageElement;

    console.error('IMAGE FAILED:', img.src);

    img.onerror = null;
    img.src = this.fallbackImage;

  }

  get finalPrice(): number {

    if (!this.product) {
      return 0;
    }

    return this.product.discountPrice ?? this.product.price;

  }

  addToCart(): void {

    if (!this.product || this.addingToCart) {
      return;
    }

    if (this.product.stockQuantity <= 0) {
      return;
    }

    this.message = '';
    this.addingToCart = true;

    this.cart.add(this.product.id).subscribe({

      next: () => {

        this.message = 'Product added to cart successfully!';
        this.messageType = 'success';

        this.addingToCart = false;

        this.cdr.detectChanges();

      },

      error: (err) => {

        console.error('ADD TO CART ERROR:', err);

        this.message =
          err.error?.message ||
          'Unable to add product to cart.';

        this.messageType = 'error';

        this.addingToCart = false;

        this.cdr.detectChanges();

      }

    });

  }

}
