
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { ProductService } from '../../core/services/product';
import { ProductCardComponent } from '../../shared/product-card/product-card';
import { Product } from '../../models/shop';
import { CartService } from '../../core/services/cart';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ProductCardComponent
  ],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent implements OnInit {

  private productsApi = inject(ProductService);
  private cartApi = inject(CartService);

  products: Product[] = [];

  loading = true;
  message = '';
  messageType: 'success' | 'error' = 'success';

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;

    this.productsApi.getAll({
      page: 1,
      pageSize: 8
    }).subscribe({

      next: res => {
        this.products = res.products ?? [];
        this.loading = false;
      },

      error: () => {
        this.loading = false;
        this.messageType = 'error';
        this.message = 'Unable to load products. Please try again.';
      }

    });
  }

  addToCart(product: Product): void {

    this.message = '';

    this.cartApi.add(product.id).subscribe({

      next: () => {
        this.messageType = 'success';
        this.message = `${product.name} added to your cart.`;
      },

      error: err => {
        this.messageType = 'error';

        this.message =
          err.error?.message ||
          'Please login to add products to your cart.';
      }

    });
  }
}
