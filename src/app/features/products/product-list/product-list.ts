
import {
  Component,
  OnInit,
  OnDestroy,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ProductService } from '../../../core/services/product';
import { CartService } from '../../../core/services/cart';
import { CategoryService } from '../../../core/services/category';
import { ProductCardComponent } from '../../../shared/product-card/product-card';
import { Product, Category } from '../../../models/shop';

import { Subscription, Subject, debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductListComponent implements OnInit, OnDestroy {

  private api = inject(ProductService);
  private categoryApi = inject(CategoryService);
  private cartApi = inject(CartService);

  products: Product[] = [];
  categories: Category[] = [];

  search = '';
  categoryId: number | null = null;
  minPrice: number | null = null;
  maxPrice: number | null = null;

  sort = 'newest';

  page = 1;
  pageSize = 12;
  totalPages = 1;
  totalProducts = 0;

  loading = false;

  cartLoadingId: number | null = null;
  cartSuccessId: number | null = null;

  toastMessage = '';
  toastType: 'success' | 'error' = 'success';

  errorMessage = '';

  private searchSubject = new Subject<string>();

  private toastTimer?: ReturnType<typeof setTimeout>;

  private requestSubscription?: Subscription;
  private cartSubscription?: Subscription;
  private searchSubscription?: Subscription;

  ngOnInit(): void {

    this.categoryApi.getAll().subscribe({
      next: data => this.categories = data,
      error: err => console.error('Category Error:', err)
    });

    // Automatic search while typing
    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(350),
      distinctUntilChanged()
    ).subscribe(() => {
      this.page = 1;
      this.loadProducts();
    });

    this.loadProducts();
  }

  onSearchChange(value: string): void {
    this.search = value;
    this.searchSubject.next(value.trim());
  }

  loadProducts(): void {

    this.loading = true;
    this.errorMessage = '';

    this.requestSubscription?.unsubscribe();

    this.requestSubscription = this.api.getAll({

      search: this.search.trim(),

      categoryId: this.categoryId || undefined,

      minPrice: this.minPrice ?? undefined,

      maxPrice: this.maxPrice ?? undefined,

      sort: this.sort,

      page: this.page,

      pageSize: this.pageSize

    }).subscribe({

      next: res => {

       this.products = res.products ?? [];

        this.totalPages = Math.max(1, res.totalPages || 1);

        this.totalProducts = res.total ?? this.products.length;

        this.loading = false;

      },

      error: err => {

        console.error('Products Error:', err);

        this.products = [];
        this.totalPages = 1;
        this.totalProducts = 0;
        this.loading = false;

        this.errorMessage =
          'Unable to load products. Please try again.';

      }

    });

  }

  applyFilters(): void {

    if (
      this.minPrice !== null &&
      this.maxPrice !== null &&
      this.minPrice > this.maxPrice
    ) {
      this.showToast(
        'Minimum price cannot be greater than maximum price.',
        'error'
      );
      return;
    }

    this.page = 1;
    this.loadProducts();

  }

  resetFilters(): void {

    this.search = '';
    this.searchSubject.next('');

    this.categoryId = null;
    this.minPrice = null;
    this.maxPrice = null;
    this.sort = 'newest';

    this.page = 1;

    this.loadProducts();

  }

  changePage(value: number): void {

    const nextPage = this.page + value;

    if (nextPage < 1 || nextPage > this.totalPages) {
      return;
    }

    this.page = nextPage;

    this.loadProducts();

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  }

  addToCart(product: Product): void {

    if (this.cartLoadingId !== null) {
      return;
    }

    if (product.stockQuantity <= 0) {
      this.showToast('This product is out of stock.', 'error');
      this.loadProducts();
      return;
    }

    this.toastMessage = '';
    this.cartSuccessId = null;

    this.cartLoadingId = product.id;

    this.cartSubscription?.unsubscribe();

    this.cartSubscription = this.cartApi.add(product.id, 1).subscribe({

      next: () => {

        this.cartLoadingId = null;
        this.cartSuccessId = product.id;

        this.showToast(
          `${product.name} added to cart successfully!`,
          'success'
        );

      },

      error: err => {

        console.error('Cart Error:', err);

        this.cartLoadingId = null;

        const message =
          err.error?.message ||
          err.error?.title ||
          (err.status === 401
            ? 'Please login to add products to your cart.'
            : err.status === 400
              ? 'This product cannot be added to cart.'
              : 'Unable to add product. Please try again.');

        this.showToast(message, 'error');

      }

    });

  }

  showToast(
    message: string,
    type: 'success' | 'error'
  ): void {

    this.toastMessage = message;
    this.toastType = type;

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }

    this.toastTimer = setTimeout(() => {
      this.toastMessage = '';
      this.cartSuccessId = null;
    }, 3500);

  }

  closeToast(): void {

    this.toastMessage = '';
    this.cartSuccessId = null;

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }

  }

  ngOnDestroy(): void {

    this.requestSubscription?.unsubscribe();
    this.cartSubscription?.unsubscribe();
    this.searchSubscription?.unsubscribe();

    this.searchSubject.complete();

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }

  }

}
