import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { AuthApi } from '../../services/auth-api';

import type {
  InstitutionOption
} from '../../models/account-api';

@Component({
  selector: 'app-cadastro',
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './cadastro.html',
  styleUrl: './cadastro.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CadastroPage {
  private readonly api = inject(AuthApi);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly institutions =
    signal<readonly InstitutionOption[]>([]);

  protected readonly search = signal('');
  protected readonly loading = signal(false);
  protected readonly pending = signal(false);
  protected readonly success = signal(false);
  protected readonly error = signal('');
  protected readonly catalogError = signal(false);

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
        Validators.minLength(12),
        Validators.maxLength(72)
      ]
    ],
    confirmation: [
      '',
      [Validators.required]
    ],
    institutionId: [
      0,
      [
        Validators.required,
        Validators.min(1)
      ]
    ]
  });

  protected readonly filteredInstitutions = computed(() => {
    const term = this.normalize(this.search());

    return this.institutions().filter(institution => {
      const text = this.normalize(
        `${institution.nome} ${institution.sigla} ` +
        `${institution.uf} ${institution.categoria}`
      );

      return text.includes(term);
    });
  });

  constructor() {
    this.loadInstitutions();
  }

  protected loadInstitutions(): void {
    if (this.loading()) {
      return;
    }

    this.loading.set(true);
    this.catalogError.set(false);

    this.api.listInstitutions()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: institutions => {
          this.institutions.set(institutions);
        },
        error: () => {
          this.institutions.set([]);
          this.catalogError.set(true);
        }
      });
  }

  protected updateSearch(event: Event): void {
    const input = event.target as HTMLInputElement;

    this.search.set(input.value);

    const selected = this.form.controls.institutionId.value;

    if (
      selected !== 0 &&
      !this.filteredInstitutions().some(
        institution => institution.id === selected
      )
    ) {
      this.form.controls.institutionId.setValue(0);
    }
  }

  protected submit(): void {
    if (this.pending() || this.success()) {
      return;
    }

    this.error.set('');
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      const controls = this.form.controls;

      if (controls.email.invalid) {
        this.error.set('Informe um e-mail válido.');
      } else if (controls.institutionId.invalid) {
        this.error.set('Selecione uma instituição de ensino.');
      } else if (controls.password.hasError('required')) {
        this.error.set('Informe sua senha.');
      } else if (controls.password.hasError('minlength')) {
        this.error.set('A senha precisa ter pelo menos 12 caracteres.');
      } else if (controls.password.hasError('maxlength')) {
        this.error.set('A senha excede o tamanho permitido.');
      } else if (controls.password.invalid) {
        this.error.set('A senha informada é inválida.');
      } else if (controls.confirmation.invalid) {
        this.error.set('Confirme sua senha.');
      } else {
        this.error.set('Confira os campos do formulário.');
      }

      return;
    }

    const values = this.form.getRawValue();

    if (values.password !== values.confirmation) {
      this.error.set('As senhas não são iguais.');
      return;
    }

    const bytes = new TextEncoder()
      .encode(values.password).length;

    if (
      bytes > 72 ||
      !values.password.trim() ||
      values.password.includes('\0')
    ) {
      this.error.set(
        'A senha deve respeitar o limite de 72 bytes.'
      );
      return;
    }

    if (
      !this.institutions().some(
        institution => institution.id === values.institutionId
      )
    ) {
      this.error.set('Selecione uma instituição válida.');
      return;
    }

    this.pending.set(true);

    this.api.register({
      email: values.email.trim().toLowerCase(),
      password: values.password,
      institutionId: values.institutionId
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.pending.set(false))
      )
      .subscribe({
        next: () => {
          this.form.reset();
          this.success.set(true);
        },
        error: error => {
          this.error.set(this.getErrorMessage(error));
        }
      });
  }

  private normalize(value: string): string {
    return value
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .trim();
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 0:
          return 'Não foi possível conectar ao servidor.';
        case 400:
          return 'Confira os dados informados.';
        case 403:
          return 'Sessão inválida. Tente novamente.';
        case 409:
          return 'Não foi possível realizar o cadastro com esses dados.';
        case 429:
          return 'Muitas tentativas. Tente novamente mais tarde.';
      }
    }

    return 'Não foi possível concluir o cadastro. Tente novamente.';
  }
}