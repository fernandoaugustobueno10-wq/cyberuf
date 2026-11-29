import { provideHttpClient } from '@angular/common/http';

import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { TestBed } from '@angular/core/testing';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it
} from 'vitest';

import { firstValueFrom } from 'rxjs';
import { AuthApi } from './auth-api';

describe('AuthApi authentication', () => {
  let api: AuthApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    api = TestBed.inject(AuthApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  function provideCsrf(): void {
    http.expectOne('/api/auth/csrf').flush(null, {
      status: 204,
      statusText: 'No Content',
      headers: {
        'X-CSRF-TOKEN': 'mock-token'
      }
    });
  }

  it('should send login with encoded form and CSRF', async () => {
    const result = firstValueFrom(api.login({
      email: 'TESTE@cyberuf.example',
      password: 'teste-ficticio+&2026!'
    }));

    provideCsrf();

    const request = http.expectOne('/api/auth/login');

    expect(request.request.method).toBe('POST');

    expect(
      request.request.headers.get('X-CSRF-TOKEN')
    ).toBe('mock-token');

    expect(
      request.request.headers.get('Content-Type')
    ).toBe('application/x-www-form-urlencoded');

    const body = new URLSearchParams(
      request.request.body
    );

    expect(body.get('email')).toBe(
      'teste@cyberuf.example'
    );

    expect(body.get('password')).toBe(
      'teste-ficticio+&2026!'
    );

    request.flush(null, {
      status: 204,
      statusText: 'No Content'
    });

    await result;
  });

  it('should propagate invalid credentials', async () => {
    const result = firstValueFrom(api.login({
      email: 'teste@cyberuf.example',
      password: 'senha-ficticia'
    }));

    provideCsrf();

    http.expectOne('/api/auth/login').flush(null, {
      status: 401,
      statusText: 'Unauthorized'
    });

    await expect(result).rejects.toMatchObject({
      status: 401
    });
  });

  it('should load authenticated user profile', async () => {
    const profile = {
      id: '00000000-0000-4000-8000-000000000001',
      email: 'teste@cyberuf.example',
      instituicao: {
        id: 1,
        codigoEmec: null,
        nome: 'Universidade Federal do Parana',
        sigla: 'UFPR',
        categoria: 'PUBLICA',
        uf: 'PR'
      },
      criadoEm: '2026-11-29T12:00:00Z'
    };

    const result = firstValueFrom(api.getProfile());

    const request = http.expectOne('/api/usuarios/me');

    expect(request.request.method).toBe('GET');

    request.flush(profile);

    expect(await result).toEqual(profile);
  });

  it('should reject profile without authentication', async () => {
    const result = firstValueFrom(api.getProfile());

    http.expectOne('/api/usuarios/me').flush(null, {
      status: 401,
      statusText: 'Unauthorized'
    });

    await expect(result).rejects.toMatchObject({
      status: 401
    });
  });

  it('should send logout with fresh CSRF token', async () => {
    const result = firstValueFrom(api.logout());

    provideCsrf();

    const request = http.expectOne('/api/auth/logout');

    expect(request.request.method).toBe('POST');

    expect(
      request.request.headers.get('X-CSRF-TOKEN')
    ).toBe('mock-token');

    request.flush(null, {
      status: 204,
      statusText: 'No Content'
    });

    await result;
  });
});