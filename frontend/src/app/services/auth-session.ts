import {
  Injectable,
  computed,
  inject,
  signal
} from '@angular/core';

import { HttpErrorResponse } from '@angular/common/http';
import { finalize, switchMap } from 'rxjs';

import { AuthApi } from './auth-api';
import { SimulationSession } from './simulation-session';

import type {
  LoginRequest,
  UserProfile
} from '../models/account-api';

type SessionStatus =
  | 'checking'
  | 'guest'
  | 'authenticated'
  | 'unavailable';

type SessionOperation =
  | 'refresh'
  | 'login'
  | 'logout'
  | null;

@Injectable({
  providedIn: 'root'
})
export class AuthSession {
  private readonly api = inject(AuthApi);
  private readonly simulation = inject(SimulationSession);

  private readonly currentProfile =
    signal<UserProfile | null>(null);

  private readonly currentStatus =
    signal<SessionStatus>('checking');

  private readonly operation =
    signal<SessionOperation>(null);

  private readonly currentError = signal('');
  private readonly currentNotice = signal('');

  readonly profile = this.currentProfile.asReadonly();
  readonly status = this.currentStatus.asReadonly();
  readonly error = this.currentError.asReadonly();
  readonly notice = this.currentNotice.asReadonly();

  readonly authenticated = computed(
    () => this.status() === 'authenticated'
  );

  readonly loading = computed(
    () => this.operation() === 'refresh'
  );

  readonly pending = computed(
    () =>
      this.operation() === 'login' ||
      this.operation() === 'logout'
  );

  constructor() {
    this.refresh();
  }

  refresh(): void {
    if (this.operation() !== null) {
      return;
    }

    this.operation.set('refresh');
    this.currentError.set('');

    this.api.getProfile()
      .pipe(
        finalize(() => this.operation.set(null))
      )
      .subscribe({
        next: profile => {
          this.updateProfile(profile, 'authenticated');
        },
        error: error => {
          if (
            error instanceof HttpErrorResponse &&
            error.status === 401
          ) {
            this.updateProfile(null, 'guest');
          } else {
            this.updateProfile(null, 'unavailable');

            this.currentError.set(
              'Nao foi possivel verificar sua sessao.'
            );
          }
        }
      });
  }

  login(request: LoginRequest): void {
    if (this.operation() !== null || this.authenticated()) {
      return;
    }

    this.clearMessages();
    this.operation.set('login');

    let credentialsAccepted = false;

    this.api.login(request)
      .pipe(
        switchMap(() => {
          credentialsAccepted = true;
          return this.api.getProfile();
        }),
        finalize(() => this.operation.set(null))
      )
      .subscribe({
        next: profile => {
          this.updateProfile(profile, 'authenticated');

          this.currentNotice.set(
            'Login realizado com sucesso.'
          );
        },
        error: error => {
          if (credentialsAccepted) {
            this.updateProfile(null, 'unavailable');

            this.currentError.set(
              'Nao foi possivel confirmar sua sessao. Tente novamente.'
            );
            return;
          }

          this.currentError.set(
            this.loginErrorMessage(error)
          );
        }
      });
  }

  logout(): void {
    if (
      this.operation() !== null ||
      !this.authenticated()
    ) {
      return;
    }

    this.clearMessages();
    this.operation.set('logout');

    this.api.logout()
      .pipe(
        finalize(() => this.operation.set(null))
      )
      .subscribe({
        next: () => {
          this.updateProfile(null, 'guest');

          this.currentNotice.set(
            'Voce saiu da sua conta.'
          );
        },
        error: error => {
          if (
            error instanceof HttpErrorResponse &&
            error.status === 401
          ) {
            this.updateProfile(null, 'guest');
            return;
          }

          this.currentError.set(
            'Nao foi possivel encerrar a sessao. Tente novamente.'
          );
        }
      });
  }

  clearMessages(): void {
    this.currentError.set('');
    this.currentNotice.set('');
  }

  private updateProfile(
    profile: UserProfile | null,
    status: SessionStatus
  ): void {
    const previousId = this.currentProfile()?.id;
    const nextId = profile?.id;

    if (previousId !== nextId) {
      this.simulation.clear();
    }

    this.currentProfile.set(profile);
    this.currentStatus.set(status);
  }

  private loginErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 0:
          return 'Nao foi possivel conectar ao servidor.';
        case 401:
          return 'E-mail ou senha invalidos.';
        case 403:
          return 'Sessao invalida. Tente novamente.';
        case 429:
          return 'Muitas tentativas. Tente novamente mais tarde.';
      }
    }

    return 'Nao foi possivel concluir o login.';
  }
}