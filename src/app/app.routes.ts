
import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [

  // Initial Welcome Screen
  {
    path: '',
    redirectTo: 'welcome',
    pathMatch: 'full'
  },

  {
    path: 'welcome',
    loadComponent: () =>
      import('./features/welcome/welcome')
        .then(m => m.WelcomeComponent)
  },

  // Public authentication pages
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login')
        .then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register')
        .then(m => m.RegisterComponent)
  },

  // All customer pages require login
  {
    path: 'home',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/home/home')
        .then(m => m.HomeComponent)
  },
  {
    path: 'products',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/products/product-list/product-list')
        .then(m => m.ProductListComponent)
  },
  {
    path: 'products/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/products/product-details/product-details')
        .then(m => m.ProductDetailsComponent)
  },
  {
    path: 'cart',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/cart/cart')
        .then(m => m.CartComponent)
  },
  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/checkout/checkout')
        .then(m => m.CheckoutComponent)
  },
  {
    path: 'orders',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/orders/orders')
        .then(m => m.OrdersComponent)
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/profile/profile')
        .then(m => m.ProfileComponent)
  },

  // Admin pages
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard/dashboard')
            .then(m => m.AdminDashboardComponent)
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./features/admin/products/products')
            .then(m => m.AdminProductsComponent)
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./features/admin/categories/categories')
            .then(m => m.AdminCategoriesComponent)
      },
      {
        path: 'orders',
        loadComponent: () =>
          import('./features/admin/orders/orders')
            .then(m => m.AdminOrdersComponent)
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/admin/users/users')
            .then(m => m.AdminUsersComponent)
      }
    ]
  },

  // Unknown URLs
  {
    path: '**',
    redirectTo: 'welcome'
  }

];
