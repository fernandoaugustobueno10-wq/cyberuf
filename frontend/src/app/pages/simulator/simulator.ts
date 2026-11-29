import {
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';

import {
  HttpErrorResponse
} from '@angular/common/http';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  PHISHING_SCENARIOS
} from '../../data/phishing-scenarios';

import type {
  PhishingScenario,
  ScenarioClassification,
  ScenarioType
} from '../../models/phishing-scenario';

import type {
  SimulationAnswer
} from '../../models/simulation-answer';

import type {
  TrainingResponse
} from '../../models/training-api';

import {
  EducationalFeedback
} from '../../shared/educational-feedback/educational-feedback';

import {
  SimulationResults
} from '../../shared/simulation-results/simulation-results';

import {
  SimulationSession
} from '../../services/simulation-session';

import { AuthSession } from '../../services/auth-session';
import { TrainingApi } from '../../services/training-api';

type SimulationStatus =
  | 'idle'
  | 'running'
  | 'completed';

type SaveStatus =
  | 'idle'
  | 'guest'
  | 'saving'
  | 'saved'
  | 'error';

@Component({
  selector: 'app-simulator',
  imports: [
    EducationalFeedback,
    SimulationResults
  ],
  templateUrl: './simulator.html',
  styleUrl: './simulator.css'
})
export class Simulator {

  private readonly session = inject(SimulationSession);
  private readonly auth = inject(AuthSession);
  private readonly api = inject(TrainingApi);
  private readonly destroyRef = inject(DestroyRef);

  private readonly attemptId = signal<string | null>(null);
  private readonly ownerId = signal<string | null>(null);

  protected readonly scenarios =
    signal<readonly PhishingScenario[]>(
      PHISHING_SCENARIOS
    );

  protected readonly status =
    signal<SimulationStatus>('idle');

  protected readonly currentIndex = signal(0);

  protected readonly answers =
    signal<readonly SimulationAnswer[]>([]);

  protected readonly saveStatus =
    signal<SaveStatus>('idle');

  protected readonly saveError = signal('');

  protected readonly persistedResult =
    signal<TrainingResponse | null>(null);

  protected readonly totalScenarios = computed(
    () => this.scenarios().length
  );

  protected readonly currentScenario = computed(
    () =>
      this.scenarios()[this.currentIndex()] ?? null
  );

  protected readonly currentAnswer = computed(() => {
    const scenario = this.currentScenario();

    return this.answers().find(
      answer => answer.scenarioId === scenario?.id
    );
  });

  protected readonly progress = computed(() => {
    const total = this.totalScenarios();

    return total === 0
      ? 0
      : (this.answers().length / total) * 100;
  });

  constructor() {
    effect(() => {
      const currentUser = this.auth.profile()?.id ?? null;

      if (
        this.status() !== 'idle' &&
        this.ownerId() !== currentUser
      ) {
        this.resetSimulation();
      }
    });
  }

  protected startSimulation(): void {

    if (
      PHISHING_SCENARIOS.length === 0 ||
      this.status() === 'running'
    ) {
      return;
    }

    const userId = this.auth.profile()?.id ?? null;

    this.ownerId.set(userId);

    this.attemptId.set(
      userId ? crypto.randomUUID() : null
    );

    this.scenarios.set(
      this.shuffleScenarios(PHISHING_SCENARIOS)
    );

    this.answers.set([]);
    this.currentIndex.set(0);
    this.saveStatus.set('idle');
    this.saveError.set('');
    this.persistedResult.set(null);
    this.status.set('running');
  }

  protected classify(
    classification: ScenarioClassification
  ): void {

    if (this.status() !== 'running') {
      return;
    }

    if (
      classification !== 'legitimate' &&
      classification !== 'suspicious'
    ) {
      return;
    }

    const scenario = this.currentScenario();

    if (!scenario || this.currentAnswer()) {
      return;
    }

    this.answers.update(answers => [
      ...answers,
      {
        scenarioId: scenario.id,
        classification
      }
    ]);
  }

  protected nextScenario(): void {

    if (
      this.status() !== 'running' ||
      !this.currentAnswer()
    ) {
      return;
    }

    const currentUser = this.auth.profile()?.id ?? null;

    if (currentUser !== this.ownerId()) {
      this.resetSimulation();
      return;
    }

    const nextIndex = this.currentIndex() + 1;

    if (nextIndex >= this.totalScenarios()) {

      this.session.saveResult(
        this.scenarios(),
        this.answers()
      );

      this.status.set('completed');

      if (this.ownerId()) {
        this.saveTraining();
      } else {
        this.saveStatus.set('guest');
      }

      return;
    }

    this.currentIndex.set(nextIndex);
  }

  protected saveTraining(): void {

    if (
      this.status() !== 'completed' ||
      this.saveStatus() === 'saving' ||
      this.saveStatus() === 'saved'
    ) {
      return;
    }

    const attemptId = this.attemptId();
    const ownerId = this.ownerId();

    if (
      !attemptId ||
      !ownerId ||
      this.auth.profile()?.id !== ownerId
    ) {
      return;
    }

    this.saveStatus.set('saving');
    this.saveError.set('');

    this.api.registrar(
      {
        tentativaId: attemptId,
        versao: 'phishing-v1',
        respostas: [...this.answers()]
      },
      ownerId
    )
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: result => {

          if (
            this.attemptId() !== attemptId ||
            this.auth.profile()?.id !== ownerId
          ) {
            return;
          }

          this.persistedResult.set(result);
          this.saveStatus.set('saved');
        },

        error: error => {

          if (
            this.attemptId() !== attemptId ||
            this.auth.profile()?.id !== ownerId
          ) {
            return;
          }

          this.saveStatus.set('error');

          this.saveError.set(
            this.getSaveError(error)
          );
        }
      });
  }

  protected resetSimulation(): void {

    this.answers.set([]);
    this.currentIndex.set(0);
    this.status.set('idle');

    this.attemptId.set(null);
    this.ownerId.set(null);
    this.saveStatus.set('idle');
    this.saveError.set('');
    this.persistedResult.set(null);
  }

  protected getTypeLabel(
    type: ScenarioType
  ): string {

    const labels: Record<ScenarioType, string> = {
      email: 'E-mail',
      message: 'Mensagem',
      website: 'Página web'
    };

    return labels[type];
  }

  protected getClassificationLabel(
    classification: ScenarioClassification
  ): string {

    return classification === 'legitimate'
      ? 'Legítimo'
      : 'Suspeito';
  }

  private getSaveError(error: unknown): string {

    if (error instanceof HttpErrorResponse) {

      switch (error.status) {

        case 0:
          return 'Servidor indisponível. Tente novamente.';

        case 401:
          return 'Sua sessão expirou. O resultado não foi salvo.';

        case 403:
          return 'Não foi possível validar sua sessão.';

        case 409:
          return 'A conta autenticada foi alterada.';

        case 400:
          return 'O servidor rejeitou os dados do treinamento.';
      }
    }

    return 'Não foi possível salvar o resultado.';
  }

  private shuffleScenarios(
    scenarios: readonly PhishingScenario[]
  ): PhishingScenario[] {

    const shuffled = [...scenarios];

    for (
      let index = shuffled.length - 1;
      index > 0;
      index--
    ) {

      const randomIndex = Math.floor(
        Math.random() * (index + 1)
      );

      [
        shuffled[index],
        shuffled[randomIndex]
      ] = [
        shuffled[randomIndex],
        shuffled[index]
      ];
    }

    return shuffled;
  }
}