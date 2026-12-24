
import {
  Component,
  Input,
  Output,
  EventEmitter
} from '@angular/core';

import { CommonModule, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Product } from '../../models/shop';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, RouterLink],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css'
})
export class ProductCardComponent {

  @Input({ required: true }) product!: Product;

  @Input() loading = false;

  @Input() added = false;

  @Output() add = new EventEmitter<Product>();

  private imageFailed = false;

  get image(): string {

    if (this.imageFailed) {
      return 'https://placehold.co/600x500/F0EFE8/596A50?text=ShopSphere';
    }

    const imageUrl =
      this.product?.imageUrl ||
      this.product?.images?.[0]?.imageUrl;

    if (!imageUrl || !imageUrl.trim()) {
      return 'https://placehold.co/600x500/F0EFE8/596A50?text=ShopSphere';
    }

    const value = imageUrl.trim();

    // Already absolute URL
    if (/^https?:\/\//i.test(value)) {
      return value;
    }

    // Get API server base URL
    const apiBase = new URL(environment.apiUrl);

    // Remove /api from API URL
    const serverBase = `${apiBase.origin}/`;

    // Handle relative and root-relative image paths
    const normalizedPath = value.startsWith('/')
      ? value.substring(1)
      : value;

    return new URL(normalizedPath, serverBase).toString();

  }

  onImageError(): void {

    this.imageFailed = true;

  }

  get finalPrice(): number {

    return this.product.discountPrice ?? this.product.price;

  }

  get outOfStock(): boolean {

    return this.product.stockQuantity <= 0;

  }

  addToCart(): void {

    if (this.loading || this.outOfStock) {
      return;
    }

    this.add.emit(this.product);

  }

}
