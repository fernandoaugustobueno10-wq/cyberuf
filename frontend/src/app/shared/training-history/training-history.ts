import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked
} from '@angular/core';

import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';

import { AuthSession } from '../../services/auth-session';

import {
  TrainingHistoryApi
} from '../../services/training-history-api';

import type {
  TrainingHistoryResponse
} from '../../models/training-history';

interface HistoryState {
  readonly ownerId: string;
  readonly pagina: number;
  readonly loading: boolean;
  readonly error: string;
  readonly data: TrainingHistoryResponse | null;
}

@Component({
  selector: 'app-training-history',
  imports: [RouterLink],
  templateUrl: './training-history.html',
  styleUrl: './training-history.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TrainingHistory {

  private readonly auth = inject(AuthSession);
  private readonly api = inject(TrainingHistoryApi);

  private readonly reload = signal(0);

  private readonly selection = signal({
    ownerId: '',
    pagina: 0
  });

  private readonly state =
    signal<HistoryState | null>(null);

  protected readonly pagina = computed(() => {

    const ownerId = this.auth.profile()?.id;
    const selection = this.selection();

    return selection.ownerId === ownerId
      ? selection.pagina
      : 0;
  });

  protected readonly view = computed(() => {

    const state = this.state();

    return state &&
      state.ownerId === this.auth.profile()?.id &&
      state.pagina === this.pagina()
        ? state
        : null;
  });

  private readonly dateFormatter =
    new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short'
    });

  constructor() {

    effect(onCleanup => {

      const ownerId = this.auth.profile()?.id;
      const pagina = this.pagina();

      this.reload();

      if (!ownerId) {
        this.state.set(null);
        return;
      }

      this.state.set({
        ownerId,
        pagina,
        loading: true,
        error: '',
        data: null
      });

      const subscription = this.api
        .consultar(ownerId, pagina)
        .subscribe({

          next: data => {

            this.state.set({
              ownerId,
              pagina,
              loading: false,
              error: '',
              data
            });
          },

          error: error => {

            this.state.set({
              ownerId,
              pagina,
              loading: false,
              error: this.errorMessage(error),
              data: null
            });

            if (
              error instanceof HttpErrorResponse &&
              (error.status === 401 || error.status === 409)
            ) {
              untracked(() => this.auth.refresh());
            }
          }
        });

      onCleanup(() => subscription.unsubscribe());
    });
  }

  protected atualizar(): void {

    if (!this.view()?.loading) {
      this.reload.update(value => value + 1);
    }
  }

  protected anterior(): void {

    const ownerId = this.auth.profile()?.id;

    if (
      !ownerId ||
      this.pagina() === 0 ||
      this.view()?.loading
    ) {
      return;
    }

    this.selection.set({
      ownerId,
      pagina: this.pagina() - 1
    });
  }

  protected proxima(): void {

    const ownerId = this.auth.profile()?.id;

    if (
      !ownerId ||
      !this.view()?.data?.temProxima
    ) {
      return;
    }

    this.selection.set({
      ownerId,
      pagina: this.pagina() + 1
    });
  }

  protected formatDate(value: string): string {

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? 'Data indisponível'
      : this.dateFormatter.format(date);
  }

  private errorMessage(error: unknown): string {

    if (error instanceof HttpErrorResponse) {

      if (error.status === 401) {
        return 'Sua sessão expirou. Entre novamente.';
      }

      if (error.status === 409) {
        return 'A conta autenticada foi alterada.';
      }
    }

    return 'Não foi possível carregar seu histórico.';
  }
}