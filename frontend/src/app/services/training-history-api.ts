import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import type {
  TrainingHistoryResponse
} from '../models/training-history';

@Injectable({
  providedIn: 'root'
})
export class TrainingHistoryApi {

  private readonly http = inject(HttpClient);

  consultar(
    usuarioId: string,
    pagina = 0
  ): Observable<TrainingHistoryResponse> {

    return this.http.get<TrainingHistoryResponse>(
      '/api/treinamentos/historico',
      {
        params: {
          pagina: pagina.toString()
        },
        headers: {
          'X-CyberUF-User': usuarioId
        }
      }
    );
  }
}