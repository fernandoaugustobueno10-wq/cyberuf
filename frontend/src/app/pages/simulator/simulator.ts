import {
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';

import {
  PHISHING_SCENARIOS,
} from '../../data/phishing-scenarios';

import type {
  PhishingScenario,
  ScenarioClassification,
  ScenarioType,
} from '../../models/phishing-scenario';

import type {
  SimulationAnswer,
} from '../../models/simulation-answer';

import {
  EducationalFeedback,
} from '../../shared/educational-feedback/educational-feedback';

import {
  SimulationResults,
} from '../../shared/simulation-results/simulation-results';

import {
  SimulationSession,
} from '../../services/simulation-session';

type SimulationStatus = 'idle' | 'running' | 'completed';

@Component({
  selector: 'app-simulator',
  imports: [
    EducationalFeedback,
    SimulationResults,
  ],
  templateUrl: './simulator.html',
  styleUrl: './simulator.css',
})
export class Simulator {
  private readonly session = inject(
    SimulationSession,
  );

  protected readonly scenarios =
    signal<readonly PhishingScenario[]>(PHISHING_SCENARIOS);

  protected readonly status =
    signal<SimulationStatus>('idle');

  protected readonly currentIndex = signal(0);

  protected readonly answers =
    signal<readonly SimulationAnswer[]>([]);

  protected readonly totalScenarios = computed(
    () => this.scenarios().length,
  );

  protected readonly currentScenario = computed(
    () => this.scenarios()[this.currentIndex()] ?? null,
  );

  protected readonly currentAnswer = computed(() => {
    const scenario = this.currentScenario();

    return this.answers().find(
      (answer) => answer.scenarioId === scenario?.id,
    );
  });

  protected readonly progress = computed(() => {
    const total = this.totalScenarios();

    return total === 0
      ? 0
      : (this.answers().length / total) * 100;
  });

  protected startSimulation(): void {
    if (PHISHING_SCENARIOS.length === 0) {
      return;
    }

    this.scenarios.set(
      this.shuffleScenarios(PHISHING_SCENARIOS),
    );

    this.answers.set([]);
    this.currentIndex.set(0);
    this.status.set('running');
  }

  protected classify(
    classification: ScenarioClassification,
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

    this.answers.update((answers) => [
      ...answers,
      {
        scenarioId: scenario.id,
        classification,
      },
    ]);
  }

  protected nextScenario(): void {
    if (
      this.status() !== 'running' ||
      !this.currentAnswer()
    ) {
      return;
    }

    const nextIndex = this.currentIndex() + 1;

    if (nextIndex >= this.totalScenarios()) {
      this.session.saveResult(
        this.scenarios(),
        this.answers(),
      );

      this.status.set('completed');
      return;
    }

    this.currentIndex.set(nextIndex);
  }

  protected resetSimulation(): void {
    this.answers.set([]);
    this.currentIndex.set(0);
    this.status.set('idle');
  }

  protected getTypeLabel(type: ScenarioType): string {
    const labels: Record<ScenarioType, string> = {
      email: 'E-mail',
      message: 'Mensagem',
      website: 'Página web',
    };

    return labels[type];
  }

  protected getClassificationLabel(
    classification: ScenarioClassification,
  ): string {
    return classification === 'legitimate'
      ? 'Legítimo'
      : 'Suspeito';
  }

  private shuffleScenarios(
    scenarios: readonly PhishingScenario[],
  ): PhishingScenario[] {
    const shuffled = [...scenarios];

    for (let index = shuffled.length - 1; index > 0; index--) {
      const randomIndex = Math.floor(
        Math.random() * (index + 1),
      );

      [shuffled[index], shuffled[randomIndex]] = [
        shuffled[randomIndex],
        shuffled[index],
      ];
    }

    return shuffled;
  }
}