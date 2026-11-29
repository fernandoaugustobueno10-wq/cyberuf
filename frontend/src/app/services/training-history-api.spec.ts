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

import {
  TrainingHistoryApi
} from './training-history-api';

describe('TrainingHistoryApi', () => {

  let api: TrainingHistoryApi;
  let http: HttpTestingController;

  const usuarioId =
    '00000000-0000-4000-8000-000000000001';

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    api = TestBed.inject(TrainingHistoryApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('should request private training history',
    async () => {

      const result = firstValueFrom(
        api.consultar(usuarioId)
      );

      const request = http.expectOne(
        '/api/treinamentos/historico?pagina=0'
      );

      expect(request.request.method).toBe('GET');

      expect(
        request.request.headers.get('X-CyberUF-User')
      ).toBe(usuarioId);

      request.flush({
        pagina: 0,
        tamanho: 20,
        temProxima: false,
        resultados: []
      });

      expect(
        (await result).resultados
      ).toHaveLength(0);
    }
  );

  it('should request the selected page',
    async () => {

      const result = firstValueFrom(
        api.consultar(usuarioId, 1)
      );

      http.expectOne(
        '/api/treinamentos/historico?pagina=1'
      ).flush({
        pagina: 1,
        tamanho: 20,
        temProxima: false,
        resultados: []
      });

      expect(
        (await result).pagina
      ).toBe(1);
    }
  );

  it('should propagate account mismatch errors',
    async () => {

      const result = firstValueFrom(
        api.consultar(usuarioId)
      );

      http.expectOne(
        '/api/treinamentos/historico?pagina=0'
      ).flush(null, {
        status: 409,
        statusText: 'Conflict'
      });

      await expect(result).rejects.toMatchObject({
        status: 409
      });
    }
  );
});