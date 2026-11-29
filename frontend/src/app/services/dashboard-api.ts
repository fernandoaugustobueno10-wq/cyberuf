import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import type {
  DashboardResponse
} from '../models/dashboard-api';

@Injectable({
  providedIn: 'root'
})
export class DashboardApi {
  private readonly http = inject(HttpClient);

  consultar(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(
      '/api/dashboard/treinamentos'
    );
  }
}