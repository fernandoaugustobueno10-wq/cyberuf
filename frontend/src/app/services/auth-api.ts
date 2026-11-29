import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map, switchMap } from 'rxjs';

import type {
  InstitutionOption,
  RegistrationRequest,
  RegistrationResponse
} from '../models/account-api';

@Injectable({
  providedIn: 'root'
})
export class AuthApi {
  private readonly http = inject(HttpClient);

  listInstitutions(): Observable<readonly InstitutionOption[]> {
    return this.http.get<readonly InstitutionOption[]>(
      '/api/instituicoes'
    );
  }

  register(
    request: RegistrationRequest
  ): Observable<RegistrationResponse> {
    return this.getCsrfToken().pipe(
      switchMap(token =>
        this.http.post<RegistrationResponse>(
          '/api/auth/register',
          request,
          {
            headers: {
              'X-CSRF-TOKEN': token
            }
          }
        )
      )
    );
  }

  private getCsrfToken(): Observable<string> {
    return this.http.get<void>(
      '/api/auth/csrf',
      {
        observe: 'response'
      }
    ).pipe(
      map(response => {
        const token = response.headers.get('X-CSRF-TOKEN');

        if (!token) {
          throw new Error('Token CSRF indisponivel.');
        }

        return token;
      })
    );
  }
}