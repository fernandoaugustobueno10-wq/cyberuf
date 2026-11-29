import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { of } from 'rxjs';

import { InstitutionalDashboard } from './institutional-dashboard';
import { AuthSession } from '../../services/auth-session';
import { DashboardApi } from '../../services/dashboard-api';

import type { UserProfile } from '../../models/account-api';

describe('InstitutionalDashboard', () => {

  const user: UserProfile = {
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

  const profile = signal<UserProfile | null>(null);

  const auth = {
    profile,
    authenticated: () => profile() !== null,
    loading: () => false,
    status: () =>
      profile() ? 'authenticated' : 'guest',
    refresh: vi.fn()
  };

  const api = {
    consultar: vi.fn()
  };

  beforeEach(async () => {
    profile.set(null);
    vi.resetAllMocks();

    api.consultar.mockReturnValue(of({
      versao: 'phishing-v1',
      minimoParticipantes: 10,
      geral: null,
      publicas: null,
      privadas: null,
      instituicoes: []
    }));

    await TestBed.configureTestingModule({
      imports: [InstitutionalDashboard],
      providers: [
        {
          provide: AuthSession,
          useValue: auth
        },
        {
          provide: DashboardApi,
          useValue: api
        }
      ]
    }).compileComponents();
  });

  it('should not request indicators for visitors', async () => {
    const fixture = TestBed.createComponent(
      InstitutionalDashboard
    );

    fixture.detectChanges();
    await fixture.whenStable();

    expect(api.consultar).not.toHaveBeenCalled();

    expect(fixture.nativeElement.textContent)
      .toContain('Entrar na plataforma');
  });

  it('should show insufficient sample state', async () => {
    profile.set(user);

    const fixture = TestBed.createComponent(
      InstitutionalDashboard
    );

    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(api.consultar).toHaveBeenCalled();

    expect(fixture.nativeElement.textContent)
      .toContain('Coleta de dados em andamento');
  });

  it('should render available real indicators', async () => {
    profile.set(user);

    api.consultar.mockReturnValue(of({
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
    }));

    const fixture = TestBed.createComponent(
      InstitutionalDashboard
    );

    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const content = fixture.nativeElement.textContent;

    expect(content).toContain('75%');
    expect(content).toContain('80%');
    expect(content).toContain('70%');
  });

  it('should distinguish zero score from missing data', async () => {
    profile.set(user);

    api.consultar.mockReturnValue(of({
      versao: 'phishing-v1',
      minimoParticipantes: 10,
      geral: {
        participantes: 10,
        mediaPercentual: 0
      },
      publicas: null,
      privadas: null,
      instituicoes: []
    }));

    const fixture = TestBed.createComponent(
      InstitutionalDashboard
    );

    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent)
      .toContain('0%');

    expect(fixture.nativeElement.textContent)
      .not.toContain('Coleta de dados em andamento');
  });
});