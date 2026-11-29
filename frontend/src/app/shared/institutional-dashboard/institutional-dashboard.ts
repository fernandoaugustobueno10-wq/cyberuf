import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal
} from '@angular/core';

import { HttpErrorResponse } from '@angular/common/http';

import { AuthSession } from '../../services/auth-session';
import { DashboardApi } from '../../services/dashboard-api';

import type {
  DashboardResponse
} from '../../models/dashboard-api';

@Component({
  selector: 'app-institutional-dashboard',
  templateUrl: './institutional-dashboard.html',
  styleUrl: './institutional-dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InstitutionalDashboard {
  protected readonly auth = inject(AuthSession);
  private readonly api = inject(DashboardApi);

  private readonly reload = signal(0);

  protected readonly data =
    signal<DashboardResponse | null>(null);

  protected readonly loading = signal(false);
  protected readonly error = signal('');

  private readonly formatter = new Intl.NumberFormat(
    'pt-BR',
    { maximumFractionDigits: 2 }
  );

  constructor() {
    effect(onCleanup => {
      const userId = this.auth.profile()?.id;

      this.reload();

      this.data.set(null);
      this.error.set('');
      this.loading.set(false);

      if (!userId) {
        return;
      }

      this.loading.set(true);

      const subscription = this.api.consultar()
        .subscribe({
          next: data => {
            this.data.set(data);
            this.loading.set(false);
          },
          error: error => {
            this.loading.set(false);

            if (
              error instanceof HttpErrorResponse &&
              error.status === 401
            ) {
              this.error.set(
                'Sua sessão expirou. Entre novamente.'
              );

              this.auth.refresh();
              return;
            }

            this.error.set(
              'Não foi possível carregar os indicadores.'
            );
          }
        });

      onCleanup(() => subscription.unsubscribe());
    });
  }

  protected atualizar(): void {
    if (!this.loading()) {
      this.reload.update(value => value + 1);
    }
  }

  protected percentual(
    value: number | null | undefined
  ): string {
    return value == null
      ? '—'
      : `${this.formatter.format(value)}%`;
  }

  protected quantidade(
    value: number | null | undefined
  ): string {
    return value == null
      ? '—'
      : this.formatter.format(value);
  }
}