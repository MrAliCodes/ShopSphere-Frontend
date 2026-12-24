
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface AdminUser {
  id: number;
  fullName: string;
  email: string;
  userName: string;
  createdAt: string;
  roles: string[];
}

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private http = inject(HttpClient);

  private url = `${environment.apiUrl}/Users`;

  getAll() {
    return this.http.get<AdminUser[]>(this.url);
  }
}
