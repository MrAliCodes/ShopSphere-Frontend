
export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role?: string;
  roles?: string[];
}

export interface AuthResponse {
  message: string;
  token: string;
  user: AuthUser;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  imageUrl?: string;
  isActive: boolean;
}

export interface ProductImage {
  id: number;
  imageUrl: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  discountPrice: number | null;
  stockQuantity: number;
  sku: string;
  categoryId: number;
  category?: Category;
  imageUrl?: string;
  images?: ProductImage[];
  isFeatured: boolean;
  isActive?: boolean;
  createdAt?: string;
}

export interface ProductResponse {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  products: Product[];
}

export interface ProductQuery {
  search?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  imageUrl?: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

export interface CheckoutRequest {
  shippingAddress: string;
  phoneNumber: string;
  paymentMethod: 'CashOnDelivery';
  couponCode?: string;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  totalAmount: number;
  discountAmount: number;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  shippingAddress: string;
  phoneNumber: string;
  createdAt: string;
  items: OrderItem[];

  user?: {
    fullName: string;
    email: string;
  };
  newStatus?: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalCategories: number;
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  recentOrders: {
    id: number;
    orderNumber: string;
    customer: string;
    totalAmount: number;
    status: string;
    createdAt: string;
  }[];
}