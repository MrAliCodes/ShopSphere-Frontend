import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { DashboardStats } from '../../models/shop';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);

  getStatistics() {
    return this.http.get<DashboardStats>(
      `${environment.apiUrl}/Dashboard/statistics`
    );
  }
}