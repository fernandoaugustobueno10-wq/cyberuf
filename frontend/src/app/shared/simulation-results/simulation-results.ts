import {
  Component,
  computed,
  input,
  output,
} from '@angular/core';

import type {
  PhishingScenario,
  ScenarioClassification,
  ScenarioType,
} from '../../models/phishing-scenario';

import type {
  SimulationAnswer,
} from '../../models/simulation-answer';

interface ReviewedAnswer {
  readonly scenario: PhishingScenario;
  readonly answer: ScenarioClassification;
  readonly correct: boolean;
}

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

  protected readonly reviewedAnswers = computed(() => {
    const answersById = new Map(
      this.answers().map((answer) => [
        answer.scenarioId,
        answer.classification,
      ]),
    );

    const reviewed: ReviewedAnswer[] = [];

    for (const scenario of this.scenarios()) {
      const answer = answersById.get(scenario.id);

      if (
        answer !== 'legitimate' &&
        answer !== 'suspicious'
      ) {
        continue;
      }

      reviewed.push({
        scenario,
        answer,
        correct: answer === scenario.classification,
      });
    }

    return reviewed;
  });

  protected readonly total = computed(
    () => this.scenarios().length,
  );

  protected readonly correct = computed(
    () =>
      this.reviewedAnswers().filter(
        (item) => item.correct,
      ).length,
  );

  protected readonly incorrect = computed(
    () => this.reviewedAnswers().length - this.correct(),
  );

  protected readonly percentage = computed(() =>
    this.total() === 0
      ? 0
      : Math.round(
          (this.correct() / this.total()) * 100,
        ),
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

  protected readonly categories = computed(() => {
    const types: readonly {
      type: ScenarioType;
      label: string;
    }[] = [
      { type: 'email', label: 'E-mails' },
      { type: 'message', label: 'Mensagens' },
      { type: 'website', label: 'Páginas web' },
    ];

    return types.map(({ type, label }) => {
      const scenarios = this.scenarios().filter(
        (scenario) => scenario.type === type,
      );

      const correct = this.reviewedAnswers().filter(
        (item) =>
          item.scenario.type === type &&
          item.correct,
      ).length;

      const total = scenarios.length;

      return {
        label,
        correct,
        total,
        percentage:
          total === 0
            ? 0
            : Math.round((correct / total) * 100),
      };
    });
  });

  protected classificationLabel(
    classification: ScenarioClassification,
  ): string {
    return classification === 'legitimate'
      ? 'Legítimo'
      : 'Suspeito';
  }
}