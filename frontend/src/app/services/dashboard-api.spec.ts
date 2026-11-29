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

import { DashboardApi } from './dashboard-api';

describe('DashboardApi', () => {
  let api: DashboardApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    api = TestBed.inject(DashboardApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('should load institutional indicators', async () => {
    const result = firstValueFrom(api.consultar());

    const request = http.expectOne(
      '/api/dashboard/treinamentos'
    );

    expect(request.request.method).toBe('GET');

    request.flush({
      versao: 'phishing-v1',
      minimoParticipantes: 10,
      geral: {
        participantes: 20,
        mediaPercentual: 75
      },
      publicas: {
        participantes: 10,
        mediaPercentual: 80
      },
      privadas: {
        participantes: 10,
        mediaPercentual: 70
      },
      instituicoes: []
    });

    expect(
      (await result).geral?.mediaPercentual
    ).toBe(75);
  });

  it('should preserve unavailable indicators', async () => {
    const result = firstValueFrom(api.consultar());

    http.expectOne(
      '/api/dashboard/treinamentos'
    ).flush({
      versao: 'phishing-v1',
      minimoParticipantes: 10,
      geral: null,
      publicas: null,
      privadas: null,
      instituicoes: []
    });

    const data = await result;

    expect(data.geral).toBeNull();
    expect(data.instituicoes).toHaveLength(0);
  });

  it('should propagate authentication errors', async () => {
    const result = firstValueFrom(api.consultar());

    http.expectOne(
      '/api/dashboard/treinamentos'
    ).flush(null, {
      status: 401,
      statusText: 'Unauthorized'
    });

    await expect(result).rejects.toMatchObject({
      status: 401
    });
  });
});