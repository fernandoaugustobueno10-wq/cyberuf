import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import {
  Observable,
  switchMap
} from 'rxjs';

import { AuthApi } from './auth-api';

import type {
  TrainingRequest,
  TrainingResponse
} from '../models/training-api';

@Injectable({
  providedIn: 'root'
})
export class TrainingApi {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthApi);

  registrar(
    request: TrainingRequest,
    usuarioId: string
  ): Observable<TrainingResponse> {

    return this.auth.getCsrfToken().pipe(
      switchMap(token =>
        this.http.post<TrainingResponse>(
          '/api/treinamentos',
          request,
          {
            headers: {
              'X-CSRF-TOKEN': token,
              'X-CyberUF-User': usuarioId
            }
          }
        )
      )
    );
  }
}