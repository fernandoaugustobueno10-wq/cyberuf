import {
  Component,
  computed,
  input,
  output,
} from '@angular/core';

import type {
  PhishingScenario,
  ScenarioClassification,
} from '../../models/phishing-scenario';

import type {
  SimulationAnswer,
} from '../../models/simulation-answer';

import {
  calculateSimulationScore,
} from '../../utils/simulation-scoring';

@Component({
  selector: 'app-simulation-results',
  templateUrl: './simulation-results.html',
  styleUrl: './simulation-results.css',
})
export class SimulationResults {
  readonly scenarios =
    input.required<readonly PhishingScenario[]>();

  readonly answers =
    input.required<readonly SimulationAnswer[]>();

  readonly restart = output<void>();

  private readonly score = computed(() =>
    calculateSimulationScore(
      this.scenarios(),
      this.answers(),
    ),
  );

  protected readonly reviewedAnswers = computed(
    () => this.score().reviewedAnswers,
  );

  protected readonly total = computed(
    () => this.score().total,
  );

  protected readonly correct = computed(
    () => this.score().correct,
  );

  protected readonly incorrect = computed(
    () => this.score().incorrect,
  );

  protected readonly percentage = computed(
    () => this.score().percentage,
  );

  protected readonly categories = computed(
    () => this.score().categories,
  );

  protected readonly performanceMessage = computed(() => {
    const percentage = this.percentage();

    if (percentage >= 90) {
      return 'Excelente desempenho no treinamento!';
    }

    if (percentage >= 70) {
      return 'Bom desempenho! Continue praticando.';
    }

    if (percentage >= 50) {
      return 'Você está evoluindo. Revise suas respostas.';
    }

    return 'Revise os conceitos e tente novamente.';
  });

  protected classificationLabel(
    classification: ScenarioClassification,
  ): string {
    return classification === 'legitimate'
      ? 'Legítimo'
      : 'Suspeito';
  }
}