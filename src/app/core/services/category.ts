import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Category } from '../../models/shop';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/Categories`;

  getAll() {
    return this.http.get<Category[]>(this.url);
  }

  getById(id: number) {
    return this.http.get<Category>(`${this.url}/${id}`);
  }

  create(data: Partial<Category>) {
    return this.http.post<Category>(this.url, data);
  }

  update(id: number, data: Partial<Category>) {
    return this.http.put<Category>(`${this.url}/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete(`${this.url}/${id}`);
  }
}