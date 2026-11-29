import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';

import {
  beforeEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import { of, throwError } from 'rxjs';

import { AuthApi } from './auth-api';
import { AuthSession } from './auth-session';
import { SimulationSession } from './simulation-session';

import type { UserProfile } from '../models/account-api';

describe('AuthSession', () => {
  const profile: UserProfile = {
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

  const api = {
    getProfile: vi.fn(),
    login: vi.fn(),
    logout: vi.fn()
  };

  const simulation = {
    clear: vi.fn()
  };

  function unauthorized() {
    return throwError(
      () => new HttpErrorResponse({ status: 401 })
    );
  }

  beforeEach(() => {
    vi.resetAllMocks();

    api.getProfile.mockReturnValue(unauthorized());
    api.login.mockReturnValue(of(undefined));
    api.logout.mockReturnValue(of(undefined));

    TestBed.configureTestingModule({
      providers: [
        AuthSession,
        {
          provide: AuthApi,
          useValue: api
        },
        {
          provide: SimulationSession,
          useValue: simulation
        }
      ]
    });
  });

  it('should initialize as guest', () => {
    const session = TestBed.inject(AuthSession);

    expect(session.status()).toBe('guest');
    expect(session.profile()).toBeNull();
    expect(session.authenticated()).toBe(false);
  });

  it('should restore existing authenticated session', () => {
    api.getProfile.mockReturnValue(of(profile));

    const session = TestBed.inject(AuthSession);

    expect(session.authenticated()).toBe(true);
    expect(session.profile()).toEqual(profile);
  });

  it('should update global state after login', () => {
    const session = TestBed.inject(AuthSession);

    api.getProfile.mockReturnValue(of(profile));

    session.login({
      email: profile.email,
      password: 'senha-ficticia-teste'
    });

    expect(session.authenticated()).toBe(true);
    expect(session.profile()).toEqual(profile);
    expect(simulation.clear).toHaveBeenCalledOnce();
  });

  it('should reject invalid credentials', () => {
    const session = TestBed.inject(AuthSession);

    api.login.mockReturnValue(unauthorized());

    session.login({
      email: profile.email,
      password: 'senha-ficticia-incorreta'
    });

    expect(session.authenticated()).toBe(false);
    expect(session.error()).not.toBe('');
  });

  it('should clear profile and local results on logout', () => {
    api.getProfile.mockReturnValue(of(profile));

    const session = TestBed.inject(AuthSession);

    simulation.clear.mockClear();

    session.logout();

    expect(session.status()).toBe('guest');
    expect(session.profile()).toBeNull();
    expect(simulation.clear).toHaveBeenCalledOnce();
  });

  it('should preserve profile when logout fails', () => {
    api.getProfile.mockReturnValue(of(profile));

    const session = TestBed.inject(AuthSession);

    api.logout.mockReturnValue(
      throwError(
        () => new HttpErrorResponse({ status: 503 })
      )
    );

    session.logout();

    expect(session.authenticated()).toBe(true);
    expect(session.error()).not.toBe('');
  });

  it('should clear an expired authenticated session', () => {
    api.getProfile.mockReturnValue(of(profile));

    const session = TestBed.inject(AuthSession);

    api.getProfile.mockReturnValue(unauthorized());

    session.refresh();

    expect(session.status()).toBe('guest');
    expect(session.profile()).toBeNull();
  });

  it('should distinguish unavailable server from guest', () => {
    api.getProfile.mockReturnValue(
      throwError(
        () => new HttpErrorResponse({ status: 503 })
      )
    );

    const session = TestBed.inject(AuthSession);

    expect(session.status()).toBe('unavailable');
    expect(session.authenticated()).toBe(false);
    expect(session.error()).not.toBe('');
  });
});