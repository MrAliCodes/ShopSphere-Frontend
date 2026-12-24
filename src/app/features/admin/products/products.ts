
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ProductService } from '../../../core/services/product';
import { CategoryService } from '../../../core/services/category';
import { SidebarComponent } from '../../../shared/sidebar/sidebar';
import { Product, Category } from '../../../models/shop';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class AdminProductsComponent implements OnInit {

  private api = inject(ProductService);
  private categoryApi = inject(CategoryService);
  private cdr = inject(ChangeDetectorRef);

  private apiOrigin = new URL(environment.apiUrl).origin;

  products: Product[] = [];
  categories: Category[] = [];

  editingId: number | null = null;

  message = '';
  messageType: 'success' | 'error' = 'success';

  saving = false;
  loading = false;
  imageError = false;

  search = '';

  selectedFile: File | null = null;
  imagePreview = '';
  private previewObjectUrl = '';

  form = this.emptyForm();

  emptyForm() {
    return {
      name: '',
      description: '',
      price: 0,
      discountPrice: null as number | null,
      stockQuantity: 0,
      sku: '',
      categoryId: 0,
      imageUrl: '',
      isFeatured: false
    };
  }

  ngOnInit(): void {
    this.load();
    this.loadCategories();
  }

  get filteredProducts(): Product[] {
    const term = this.search.toLowerCase().trim();

    return this.products.filter(p =>
      !term ||
      p.name?.toLowerCase().includes(term) ||
      p.sku?.toLowerCase().includes(term)
    );
  }

  get totalStock(): number {
    return this.products.reduce(
      (total, p) => total + (p.stockQuantity || 0), 0
    );
  }

  get featuredCount(): number {
    return this.products.filter(p => p.isFeatured).length;
  }

  get lowStockCount(): number {
    return this.products.filter(
      p => p.stockQuantity <= 5
    ).length;
  }

  getImageUrl(url: string | null | undefined): string {
    if (!url) {
      return 'https://placehold.co/80x80?text=Product';
    }

    if (/^https?:\/\//i.test(url)) {
      return url;
    }

    return `${this.apiOrigin}/${url.replace(/^\/+/, '')}`;
  }

  loadCategories(): void {
    this.categoryApi.getAll().subscribe({
      next: res => {
        this.categories = res;
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Category Error:', err);
        this.showMessage('Unable to load categories.', 'error');
      }
    });
  }

  load(): void {
    this.loading = true;

    this.api.getAll({
      page: 1,
      pageSize: 100
    }).subscribe({
      next: res => {
        this.products = res.products || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Products Loading Error:', err);
        this.loading = false;

        this.showMessage(
          'Unable to load products. Please try again.',
          'error'
        );

        this.cdr.detectChanges();
      }
    });
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      this.showMessage(
        'Only JPG, PNG and WEBP images are allowed.',
        'error'
      );

      input.value = '';
      return;
    }

    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {
      this.showMessage(
        'Image size must be 5 MB or less.',
        'error'
      );

      input.value = '';
      return;
    }

    this.clearPreviewObjectUrl();

    this.selectedFile = file;
    this.previewObjectUrl = URL.createObjectURL(file);
    this.imagePreview = this.previewObjectUrl;
    this.imageError = false;
    this.message = '';

    this.cdr.detectChanges();
  }

  removeSelectedImage(): void {
    this.clearPreviewObjectUrl();

    this.selectedFile = null;
    this.imagePreview = this.form.imageUrl
      ? this.getImageUrl(this.form.imageUrl)
      : '';

    this.imageError = false;
  }

  private clearPreviewObjectUrl(): void {
    if (this.previewObjectUrl) {
      URL.revokeObjectURL(this.previewObjectUrl);
      this.previewObjectUrl = '';
    }
  }

  save(): void {

    if (!this.form.name.trim()) {
      this.showMessage('Product name is required.', 'error');
      return;
    }

    if (!this.form.description.trim()) {
      this.showMessage('Product description is required.', 'error');
      return;
    }

    if (this.form.price <= 0) {
      this.showMessage('Enter a valid product price.', 'error');
      return;
    }

    if (this.form.stockQuantity < 0) {
      this.showMessage('Stock cannot be negative.', 'error');
      return;
    }

    if (!this.form.categoryId || this.form.categoryId <= 0) {
      this.showMessage('Please select a category.', 'error');
      return;
    }

    if (!this.form.sku.trim()) {
      this.showMessage('SKU is required.', 'error');
      return;
    }

    if (
      this.form.discountPrice !== null &&
      (
        this.form.discountPrice <= 0 ||
        this.form.discountPrice >= this.form.price
      )
    ) {
      this.showMessage(
        'Discount price must be lower than regular price.',
        'error'
      );
      return;
    }

    this.saving = true;
    this.message = '';

    // Upload image first if a new file has been selected.
    if (this.selectedFile) {
      this.api.uploadImage(this.selectedFile).subscribe({
        next: response => {
          this.saveProduct(response.imageUrl);
        },
        error: err => {
          console.error('Image Upload Error:', err);
          this.saving = false;

          this.showMessage(
            err.error?.message ||
            'Image upload failed. Please try again.',
            'error'
          );

          this.cdr.detectChanges();
        }
      });

      return;
    }

    // If no new image is selected, keep the existing image URL.
    this.saveProduct(this.form.imageUrl);
  }

  private saveProduct(imageUrl: string): void {

    const payload = {
      ...this.form,
      name: this.form.name.trim(),
      description: this.form.description.trim(),
      sku: this.form.sku.trim(),
      imageUrl: imageUrl?.trim() || undefined
    };

    const isEditing = this.editingId !== null;

    const request = isEditing
      ? this.api.update(this.editingId!, payload)
      : this.api.create(payload);

    request.subscribe({
      next: () => {

        this.saving = false;

        this.reset();

        this.showMessage(
          isEditing
            ? 'Product updated successfully!'
            : 'Product added successfully!',
          'success'
        );

        this.load();
        this.cdr.detectChanges();
      },

      error: err => {

        console.error('Product Save Error:', err);
        console.error('Backend Response:', err.error);

        this.saving = false;

        const errorMessage =
          err.error?.message ||
          err.error?.title ||
          err.error?.error ||
          (err.status === 401
            ? 'Please login again.'
            : err.status === 403
              ? 'You do not have permission to manage products.'
              : 'Unable to save product. Check backend response.');

        this.showMessage(errorMessage, 'error');
        this.cdr.detectChanges();
      }
    });
  }

  edit(p: Product): void {

    this.clearPreviewObjectUrl();
    this.selectedFile = null;

    this.editingId = p.id;

    this.form = {
      name: p.name,
      description: p.description,
      price: p.price,
      discountPrice: p.discountPrice,
      stockQuantity: p.stockQuantity,
      sku: p.sku,
      categoryId: p.categoryId,
      imageUrl: p.imageUrl || '',
      isFeatured: p.isFeatured
    };

    this.imagePreview = this.form.imageUrl
      ? this.getImageUrl(this.form.imageUrl)
      : '';

    this.imageError = false;
    this.message = '';

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  remove(id: number): void {

    if (!confirm('Are you sure you want to deactivate this product?')) {
      return;
    }

    this.api.delete(id).subscribe({
      next: () => {

        this.products = this.products.filter(p => p.id !== id);

        this.showMessage(
          'Product deactivated successfully!',
          'success'
        );

        this.cdr.detectChanges();
        this.load();
      },

      error: err => {

        console.error('Product Delete Error:', err);

        this.showMessage(
          err.error?.message || 'Unable to deactivate product.',
          'error'
        );

        this.cdr.detectChanges();
      }
    });
  }

  reset(): void {
    this.clearPreviewObjectUrl();

    this.editingId = null;
    this.form = this.emptyForm();

    this.selectedFile = null;
    this.imagePreview = '';
    this.imageError = false;

    const fileInput = document.getElementById(
      'productImage'
    ) as HTMLInputElement | null;

    if (fileInput) {
      fileInput.value = '';
    }
  }

  showMessage(
    text: string,
    type: 'success' | 'error'
  ): void {
    this.message = text;
    this.messageType = type;
    this.cdr.detectChanges();
  }

  trackByProductId(index: number, product: Product): number {
    return product.id;
  }
}
