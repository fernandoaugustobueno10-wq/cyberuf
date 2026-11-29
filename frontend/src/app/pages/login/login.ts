import { TrainingHistory } from '../../shared/training-history/training-history';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { RouterLink } from '@angular/router';
import { AuthSession } from '../../services/auth-session';

@Component({
  selector: 'app-login',
  imports: [TrainingHistory, 
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginPage {
  private readonly session = inject(AuthSession);
  private readonly fb = inject(FormBuilder);

  private readonly validationError = signal('');

  protected readonly profile = this.session.profile;
  protected readonly loading = this.session.loading;
  protected readonly pending = this.session.pending;
  protected readonly notice = this.session.notice;

  protected readonly error = computed(
    () =>
      this.validationError() ||
      this.session.error()
  );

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
    this.session.refresh();
  }

  protected togglePassword(): void {
    this.showPassword.update(value => !value);
  }

  protected submit(): void {
    if (
      this.pending() ||
      this.loading() ||
      this.profile()
    ) {
      return;
    }

    this.validationError.set('');
    this.session.clearMessages();

    this.form.markAllAsTouched();

    if (this.form.controls.email.invalid) {
      this.validationError.set(
        'Informe um e-mail valido.'
      );
      return;
    }

    if (this.form.controls.password.invalid) {
      this.validationError.set(
        'Informe uma senha valida.'
      );
      return;
    }

    const values = this.form.getRawValue();

    if (
      new TextEncoder().encode(values.password).length > 72 ||
      values.password.includes('\0')
    ) {
      this.validationError.set('Senha invalida.');
      return;
    }

    this.showPassword.set(false);

    this.session.login({
      email: values.email,
      password: values.password
    });

    this.form.controls.password.reset();
  }

  protected logout(): void {
    this.validationError.set('');
    this.form.reset();
    this.showPassword.set(false);

    this.session.logout();
  }
}