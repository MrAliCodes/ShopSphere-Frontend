
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthUser, AuthResponse } from '../../models/shop';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);
  private router = inject(Router);

  private url = `${environment.apiUrl}/Auth`;

  // LOGIN
  login(data: { email: string; password: string }) {
    return this.http.post<AuthResponse>(
      `${this.url}/login`,
      data
    ).pipe(
      tap(res => this.saveSession(res))
    );
  }

  // REGISTER
  register(data: {
    fullName: string;
    email: string;
    password: string;
  }) {
    return this.http.post<AuthResponse>(
      `${this.url}/register`,
      data
    ).pipe(
      tap(res => this.saveSession(res))
    );
  }

  // SAVE SESSION
  private saveSession(res: AuthResponse): void {
    if (!res?.token || !res?.user) {
      throw new Error('Invalid authentication response.');
    }

    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(res.user));
  }

  // GET TOKEN
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // GET USER
  getUser(): AuthUser | null {
    const user = localStorage.getItem('user');

    if (!user) return null;

    try {
      return JSON.parse(user) as AuthUser;
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  }

  // CHECK LOGIN
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  // CHECK ADMIN
  isAdmin(): boolean {
    const user = this.getUser();

    const roles = [
      user?.role,
      ...(user?.roles ?? [])
    ];

    return roles.some(
      role => role?.toLowerCase() === 'admin'
    );
  }

  // LOGOUT
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    this.router.navigate(['/login']);
  }
}
