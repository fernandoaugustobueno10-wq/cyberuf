import { Injectable, signal } from '@angular/core';

import type {
  PhishingScenario,
  ScenarioType,
} from '../models/phishing-scenario';

import type {
  SimulationAnswer,
} from '../models/simulation-answer';

export interface CategoryResult {
  readonly label: string;
  readonly correct: number;
  readonly total: number;
  readonly percentage: number;
}

export interface SessionResult {
  readonly total: number;
  readonly correct: number;
  readonly incorrect: number;
  readonly percentage: number;
  readonly categories: readonly CategoryResult[];
}

@Injectable({
  providedIn: 'root',
})
export class SimulationSession {
  private readonly resultState =
    signal<SessionResult | null>(null);

  readonly result = this.resultState.asReadonly();

  saveResult(
    scenarios: readonly PhishingScenario[],
    answers: readonly SimulationAnswer[],
  ): boolean {
    if (
      scenarios.length === 0 ||
      answers.length !== scenarios.length
    ) {
      return false;
    }

    const scenarioIds = new Set(
      scenarios.map((scenario) => scenario.id),
    );

    if (scenarioIds.size !== scenarios.length) {
      return false;
    }

    const answersById = new Map(
      answers.map((answer) => [
        answer.scenarioId,
        answer.classification,
      ]),
    );

    if (answersById.size !== scenarios.length) {
      return false;
    }

    for (const scenario of scenarios) {
      const answer = answersById.get(scenario.id);

      if (
        answer !== 'legitimate' &&
        answer !== 'suspicious'
      ) {
        return false;
      }
    }

    const total = scenarios.length;

    const correct = scenarios.filter(
      (scenario) =>
        answersById.get(scenario.id) ===
        scenario.classification,
    ).length;

    const types: readonly {
      type: ScenarioType;
      label: string;
    }[] = [
      { type: 'email', label: 'E-mails' },
      { type: 'message', label: 'Mensagens' },
      { type: 'website', label: 'Páginas web' },
    ];

    const categories = types.map(({ type, label }) => {
      const group = scenarios.filter(
        (scenario) => scenario.type === type,
      );

      const groupCorrect = group.filter(
        (scenario) =>
          answersById.get(scenario.id) ===
          scenario.classification,
      ).length;

      return {
        label,
        correct: groupCorrect,
        total: group.length,
        percentage:
          group.length === 0
            ? 0
            : Math.round(
                (groupCorrect / group.length) * 100,
              ),
      };
    });

    this.resultState.set({
      total,
      correct,
      incorrect: total - correct,
      percentage: Math.round((correct / total) * 100),
      categories,
    });

    return true;
  }

  clear(): void {
    this.resultState.set(null);
  }
}