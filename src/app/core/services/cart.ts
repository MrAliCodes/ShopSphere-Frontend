
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Cart } from '../../models/shop';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private http = inject(HttpClient);

  private url = `${environment.apiUrl}/Cart`;

  private cartCountSubject = new BehaviorSubject<number>(0);

  cartCount$ = this.cartCountSubject.asObservable();

  get cartCount(): number {
    return this.cartCountSubject.value;
  }

  getCart(): Observable<Cart> {
    return this.http.get<Cart>(this.url).pipe(
      tap(cart => {
        const count = (cart.items ?? []).reduce(
          (total, item) => total + item.quantity,
          0
        );

        this.cartCountSubject.next(count);
      })
    );
  }

  refreshCount(): void {
    this.getCart().subscribe({
      error: err => console.error('Cart Count Error:', err)
    });
  }

  add(productId: number, quantity = 1) {
    const params = new HttpParams()
      .set('productId', productId)
      .set('quantity', quantity);

    return this.http.post(
      `${this.url}/add`,
      null,
      { params }
    ).pipe(
      tap(() => this.refreshCount())
    );
  }

  update(id: number, quantity: number) {
    const params = new HttpParams()
      .set('quantity', quantity);

    return this.http.put(
      `${this.url}/update/${id}`,
      null,
      { params }
    ).pipe(
      tap(() => this.refreshCount())
    );
  }

  remove(id: number) {
    return this.http.delete(
      `${this.url}/remove/${id}`
    ).pipe(
      tap(() => this.refreshCount())
    );
  }

  clear() {
    return this.http.delete(
      `${this.url}/clear`
    ).pipe(
      tap(() => this.cartCountSubject.next(0))
    );
  }

  resetCount(): void {
    this.cartCountSubject.next(0);
  }
}
