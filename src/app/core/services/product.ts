
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

import { environment } from '../../../environments/environment';
import {
  Product,
  ProductQuery,
  ProductResponse
} from '../../models/shop';

import { Observable } from 'rxjs';

interface ImageUploadResponse {
  message: string;
  imageUrl: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private http = inject(HttpClient);

  private url = `${environment.apiUrl}/Products`;

  // GET ALL PRODUCTS
  getAll(query: ProductQuery = {}): Observable<ProductResponse> {

    let params = new HttpParams();

    Object.entries(query).forEach(([key, value]) => {

      if (
        value !== undefined &&
        value !== null &&
        value !== ''
      ) {
        params = params.set(key, value.toString());
      }

    });

    return this.http.get<ProductResponse>(
      this.url,
      { params }
    );
  }

  // GET PRODUCT BY ID
  getById(id: number): Observable<Product> {

    return this.http.get<Product>(
      `${this.url}/${id}`
    );
  }

  // UPLOAD PRODUCT IMAGE
  uploadImage(file: File): Observable<ImageUploadResponse> {

    const formData = new FormData();

    formData.append('file', file);

    return this.http.post<ImageUploadResponse>(
      `${this.url}/upload-image`,
      formData
    );
  }

  // CREATE PRODUCT
  create(data: Partial<Product>): Observable<Product> {

    return this.http.post<Product>(
      this.url,
      data
    );
  }

  // UPDATE PRODUCT
  update(
    id: number,
    data: Partial<Product>
  ): Observable<Product> {

    return this.http.put<Product>(
      `${this.url}/${id}`,
      data
    );
  }

  // DELETE PRODUCT
  delete(id: number): Observable<any> {

    return this.http.delete(
      `${this.url}/${id}`
    );
  }

}
