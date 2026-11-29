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

describe('AuthApi', () => {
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

  it('should load institutions', async () => {
    const result = firstValueFrom(api.listInstitutions());

    const request = http.expectOne('/api/instituicoes');

    expect(request.request.method).toBe('GET');

    request.flush([
      {
        id: 1,
        codigoEmec: null,
        nome: 'Universidade Federal do Parana',
        sigla: 'UFPR',
        categoria: 'PUBLICA',
        uf: 'PR'
      }
    ]);

    expect(await result).toHaveLength(1);
  });

  it('should send registration with CSRF token', async () => {
    const data = {
      email: 'teste@cyberuf.example',
      password: 'senha-exclusiva-teste',
      institutionId: 1
    };

    const result = firstValueFrom(api.register(data));

    const csrf = http.expectOne('/api/auth/csrf');

    expect(csrf.request.method).toBe('GET');

    csrf.flush(null, {
      status: 204,
      statusText: 'No Content',
      headers: {
        'X-CSRF-TOKEN': 'mock-csrf-token'
      }
    });

    const request = http.expectOne('/api/auth/register');

    expect(request.request.method).toBe('POST');

    expect(
      request.request.headers.get('X-CSRF-TOKEN')
    ).toBe('mock-csrf-token');

    expect(request.request.body).toEqual(data);

    request.flush(
      { mensagem: 'Conta criada com sucesso.' },
      {
        status: 201,
        statusText: 'Created'
      }
    );

    expect(await result).toEqual({
      mensagem: 'Conta criada com sucesso.'
    });
  });

  it('should reject registration without CSRF token', async () => {
    const result = firstValueFrom(api.register({
      email: 'teste@cyberuf.example',
      password: 'senha-exclusiva-teste',
      institutionId: 1
    }));

    const csrf = http.expectOne('/api/auth/csrf');

    csrf.flush(null, {
      status: 204,
      statusText: 'No Content'
    });

    await expect(result).rejects.toThrow(
      'Token CSRF indisponivel.'
    );

    http.expectNone('/api/auth/register');
  });

  it('should propagate institution loading failures', async () => {
    const result = firstValueFrom(api.listInstitutions());

    http.expectOne('/api/instituicoes').flush(
      {},
      {
        status: 503,
        statusText: 'Service Unavailable'
      }
    );

    await expect(result).rejects.toMatchObject({
      status: 503
    });
  });
});