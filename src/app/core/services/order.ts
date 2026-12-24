
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { CheckoutRequest, Order } from '../../models/shop';

@Injectable({ providedIn: 'root' })
export class OrderService {

  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/Orders`;

  checkout(data: CheckoutRequest) {
    return this.http.post(`${this.url}/checkout`, data);
  }

  getMyOrders() {
    return this.http.get<Order[]>(`${this.url}/my-orders`);
  }

  getById(id: number) {
    return this.http.get<Order>(`${this.url}/${id}`);
  }

  getAll() {
    return this.http.get<Order[]>(`${this.url}/all`);
  }

  updateStatus(id: number, status: string) {
    const params = new HttpParams().set('status', status);

    return this.http.put(
      `${this.url}/${id}/status`,
      null,
      { params }
    );
  }

  // DELETE ORDER - INCLUDING DELIVERED
  deleteOrder(id: number) {
    return this.http.delete(`${this.url}/${id}`);
  }
}
