import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map, switchMap } from 'rxjs';

import type {
  InstitutionOption,
  RegistrationRequest,
  RegistrationResponse,
  LoginRequest,
  UserProfile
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

  login(request: LoginRequest): Observable<void> {
    const body = new URLSearchParams({
      email: request.email.trim().toLowerCase(),
      password: request.password
    }).toString();

    return this.getCsrfToken().pipe(
      switchMap(token =>
        this.http.post<void>(
          '/api/auth/login',
          body,
          {
            headers: {
              'Content-Type':
                'application/x-www-form-urlencoded',
              'X-CSRF-TOKEN': token
            }
          }
        )
      )
    );
  }

  logout(): Observable<void> {
    return this.getCsrfToken().pipe(
      switchMap(token =>
        this.http.post<void>(
          '/api/auth/logout',
          null,
          {
            headers: {
              'X-CSRF-TOKEN': token
            }
          }
        )
      )
    );
  }

  getProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(
      '/api/usuarios/me'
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