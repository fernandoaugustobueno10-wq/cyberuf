import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal
} from '@angular/core';

import { HttpErrorResponse } from '@angular/common/http';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { RouterLink } from '@angular/router';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import { finalize, switchMap } from 'rxjs';

import { AuthApi } from '../../services/auth-api';

import type {
  UserProfile
} from '../../models/account-api';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginPage {
  private readonly api = inject(AuthApi);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly profile =
    signal<UserProfile | null>(null);

  protected readonly loading = signal(true);
  protected readonly pending = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly showPassword = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    email: [
      '',
      [
        Validators.required,
        Validators.email,
        Validators.maxLength(254),
        Validators.pattern(/^[\x21-\x7E]+$/)
      ]
    ],
    password: [
      '',
      [
        Validators.required,
        Validators.maxLength(72)
      ]
    ]
  });

  constructor() {
    this.loadProfile();
  }

  protected loadProfile(): void {
    this.loading.set(true);
    this.error.set('');

    this.api.getProfile()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: profile => this.profile.set(profile),
        error: error => {
          this.profile.set(null);

          if (
            !(error instanceof HttpErrorResponse) ||
            error.status !== 401
          ) {
            this.error.set(
              'Não foi possível verificar sua sessão.'
            );
          }
        }
      });
  }

  protected togglePassword(): void {
    this.showPassword.update(value => !value);
  }

  protected submit(): void {
    if (this.pending() || this.loading() || this.profile()) {
      return;
    }

    this.error.set('');
    this.notice.set('');
    this.form.markAllAsTouched();

    if (this.form.controls.email.invalid) {
      this.error.set('Informe um e-mail válido.');
      return;
    }

    if (this.form.controls.password.invalid) {
      this.error.set('Informe uma senha válida.');
      return;
    }

    const values = this.form.getRawValue();

    if (
      new TextEncoder().encode(values.password).length > 72 ||
      values.password.includes('\0')
    ) {
      this.error.set('Senha inválida.');
      return;
    }

    this.pending.set(true);
    this.showPassword.set(false);

    this.api.login({
      email: values.email,
      password: values.password
    })
      .pipe(
        switchMap(() => this.api.getProfile()),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.pending.set(false);
          this.form.controls.password.reset();
        })
      )
      .subscribe({
        next: profile => {
          this.profile.set(profile);
          this.form.reset();
          this.notice.set('Login realizado com sucesso.');
        },
        error: error => {
          this.error.set(this.getErrorMessage(error));
        }
      });
  }

  protected logout(): void {
    if (this.pending()) {
      return;
    }

    this.pending.set(true);
    this.error.set('');
    this.notice.set('');

    this.api.logout()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.pending.set(false))
      )
      .subscribe({
        next: () => {
          this.profile.set(null);
          this.form.reset();
          this.notice.set('Você saiu da sua conta.');
        },
        error: () => {
          this.error.set(
            'Não foi possível encerrar a sessão. Tente novamente.'
          );
        }
      });
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 0:
          return 'Não foi possível conectar ao servidor.';
        case 401:
          return 'E-mail ou senha inválidos.';
        case 403:
          return 'Sessão inválida. Tente novamente.';
        case 429:
          return 'Muitas tentativas. Tente novamente mais tarde.';
      }
    }

    return 'Não foi possível concluir o login.';
  }
}