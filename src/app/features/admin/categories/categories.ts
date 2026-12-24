
import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CategoryService } from '../../../core/services/category';
import { Category } from '../../../models/shop';
import { SidebarComponent } from '../../../shared/sidebar/sidebar';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './categories.html',
  styleUrl: './categories.css'
})
export class AdminCategoriesComponent implements OnInit {
  private api = inject(CategoryService);
  private cdr = inject(ChangeDetectorRef);

  categories: Category[] = [];

  editingId: number | null = null;

  loading = false;
  saving = false;

  message = '';
  messageType: 'success' | 'error' = 'success';

  searchText = '';

  form = {
    name: '',
    description: '',
    imageUrl: '',
    isActive: true
  };

  ngOnInit(): void {
    this.load();
  }

  get filteredCategories(): Category[] {
    const search = this.searchText.toLowerCase().trim();

    if (!search) return this.categories;

    return this.categories.filter(c =>
      c.name.toLowerCase().includes(search) ||
      (c.description || '').toLowerCase().includes(search)
    );
  }

  get activeCount(): number {
    return this.categories.filter(c => c.isActive).length;
  }

  get inactiveCount(): number {
    return this.categories.filter(c => !c.isActive).length;
  }

  load(): void {
    this.loading = true;

    this.api.getAll().subscribe({
      next: res => {
        this.categories = [...res];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: err => {
        this.loading = false;
        this.showMessage(
          err.error?.message || 'Unable to load categories.',
          'error'
        );
        this.cdr.detectChanges();
      }
    });
  }

  save(): void {
    const name = this.form.name.trim();

    if (!name) {
      this.showMessage('Please enter category name.', 'error');
      return;
    }

    const payload = {
      name,
      description: this.form.description.trim(),
      imageUrl: this.form.imageUrl.trim(),
      isActive: this.form.isActive
    };

    this.saving = true;
    this.message = '';

    const request = this.editingId !== null
      ? this.api.update(this.editingId, payload)
      : this.api.create(payload);

    request.subscribe({
      next: () => {
        this.saving = false;

        this.showMessage(
          this.editingId !== null
            ? 'Category updated successfully!'
            : 'Category added successfully!',
          'success'
        );

        this.reset();

        // Automatically fetch updated categories.
        this.load();

        this.cdr.detectChanges();
      },
      error: err => {
        this.saving = false;

        this.showMessage(
          err.error?.message ||
          err.error?.title ||
          'Unable to save category.',
          'error'
        );

        this.cdr.detectChanges();
      }
    });
  }

  edit(category: Category): void {
    this.editingId = category.id;

    this.form = {
      name: category.name,
      description: category.description || '',
      imageUrl: category.imageUrl || '',
      isActive: category.isActive
    };

    this.message = '';

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  remove(id: number): void {
    if (!confirm('Are you sure you want to delete this category?')) {
      return;
    }

    this.api.delete(id).subscribe({
      next: () => {
        // Immediately remove from the visible list.
        this.categories = this.categories.filter(c => c.id !== id);

        if (this.editingId === id) {
          this.reset();
        }

        this.showMessage('Category deleted successfully!', 'success');

        // Sync with the server.
        this.load();

        this.cdr.detectChanges();
      },
      error: err => {
        this.showMessage(
          err.error?.message || 'Unable to delete category.',
          'error'
        );
      }
    });
  }

  reset(): void {
    this.editingId = null;

    this.form = {
      name: '',
      description: '',
      imageUrl: '',
      isActive: true
    };
  }

  showMessage(
    message: string,
    type: 'success' | 'error'
  ): void {
    this.message = message;
    this.messageType = type;
  }

  trackByCategoryId(index: number, category: Category): number {
    return category.id;
  }
}
