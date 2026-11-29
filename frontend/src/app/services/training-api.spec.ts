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

import { TrainingApi } from './training-api';

import type {
  TrainingRequest
} from '../models/training-api';

describe('TrainingApi', () => {

  let api: TrainingApi;
  let http: HttpTestingController;

  const usuarioId =
    '00000000-0000-4000-8000-000000000001';

  const data: TrainingRequest = {
    tentativaId:
      '00000000-0000-4000-8000-000000000002',

    versao: 'phishing-v1',

    respostas: Array.from(
      { length: 10 },
      (_, index) => ({
        scenarioId: index + 1,
        classification: 'legitimate' as const
      })
    )
  };

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    api = TestBed.inject(TrainingApi);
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

  it('should send answers with CSRF and account identity',
    async () => {

      const result = firstValueFrom(
        api.registrar(data, usuarioId)
      );

      provideCsrf();

      const request = http.expectOne(
        '/api/treinamentos'
      );

      expect(request.request.method).toBe('POST');

      expect(
        request.request.headers.get('X-CSRF-TOKEN')
      ).toBe('mock-token');

      expect(
        request.request.headers.get('X-CyberUF-User')
      ).toBe(usuarioId);

      expect(request.request.body).toEqual(data);

      expect(request.request.body)
        .not.toHaveProperty('percentual');

      request.flush({
        id: 'resultado-teste',
        tentativaId: data.tentativaId,
        versao: 'phishing-v1',
        total: 10,
        acertos: 5,
        erros: 5,
        percentual: 50,
        concluidoEm: '2026-11-29T12:00:00Z'
      });

      expect(
        (await result).percentual
      ).toBe(50);
    }
  );

  it('should propagate authentication failures',
    async () => {

      const result = firstValueFrom(
        api.registrar(data, usuarioId)
      );

      provideCsrf();

      http.expectOne('/api/treinamentos').flush(null, {
        status: 401,
        statusText: 'Unauthorized'
      });

      await expect(result).rejects.toMatchObject({
        status: 401
      });
    }
  );

  it('should propagate account mismatch failures',
    async () => {

      const result = firstValueFrom(
        api.registrar(data, usuarioId)
      );

      provideCsrf();

      http.expectOne('/api/treinamentos').flush(null, {
        status: 409,
        statusText: 'Conflict'
      });

      await expect(result).rejects.toMatchObject({
        status: 409
      });
    }
  );
});