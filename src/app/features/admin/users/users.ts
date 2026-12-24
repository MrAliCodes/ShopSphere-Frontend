
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { SidebarComponent } from '../../../shared/sidebar/sidebar';
import { UserService, AdminUser } from '../../../core/services/user';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DatePipe,
    SidebarComponent
  ],
  templateUrl: './users.html',
  styleUrl: './users.css'
})
export class AdminUsersComponent implements OnInit {

  private api = inject(UserService);

  users: AdminUser[] = [];

  loading = false;
  message = '';
  search = '';
  filterRole = 'All';

  ngOnInit(): void {
    this.load();
  }

  get filteredUsers(): AdminUser[] {
    const term = this.search.toLowerCase().trim();

    return this.users.filter(user => {

      const matchesSearch =
        !term ||
        user.fullName?.toLowerCase().includes(term) ||
        user.email?.toLowerCase().includes(term) ||
        user.userName?.toLowerCase().includes(term);

      const role = user.roles?.[0] || 'Customer';

      const matchesRole =
        this.filterRole === 'All' ||
        user.roles?.includes(this.filterRole) ||
        (!user.roles?.length && this.filterRole === 'Customer');

      return matchesSearch && matchesRole;
    });
  }

  get totalAdmins(): number {
    return this.users.filter(x =>
      x.roles?.includes('Admin')
    ).length;
  }

  get totalCustomers(): number {
    return this.users.filter(x =>
      x.roles?.includes('Customer') ||
      !x.roles?.length
    ).length;
  }

  get totalSellers(): number {
    return this.users.filter(x =>
      x.roles?.includes('Seller')
    ).length;
  }

  load(): void {
    this.loading = true;
    this.message = '';

    this.api.getAll().subscribe({

      next: res => {
        this.users = res;
        this.loading = false;
      },

      error: err => {
        this.loading = false;

        this.message =
          err.error?.message ||
          (err.status === 403
            ? 'Admin access required.'
            : 'Unable to load users. Please try again.');

        console.error('Users API Error:', err);
      }

    });
  }

  getRoleClass(roles: string[] = []): string {
    if (roles.includes('Admin')) return 'admin';
    if (roles.includes('Seller')) return 'seller';
    return 'customer';
  }

  getInitial(name: string | undefined): string {
    return name?.trim().charAt(0).toUpperCase() || 'U';
  }

  getAvatarColor(id: number): string {
    const colors = [
      'blue', 'purple', 'cyan', 'orange', 'green'
    ];

    return colors[id % colors.length];
  }
}
