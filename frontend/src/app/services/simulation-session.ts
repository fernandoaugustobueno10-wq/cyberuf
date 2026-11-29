import { Injectable, signal } from '@angular/core';

import type {
  PhishingScenario,
} from '../models/phishing-scenario';

import type {
  SimulationAnswer,
} from '../models/simulation-answer';

import {
  calculateSimulationScore,
} from '../utils/simulation-scoring';

import type {
  SessionResult,
} from '../utils/simulation-scoring';

export type {
  CategoryResult,
  SessionResult,
} from '../utils/simulation-scoring';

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
    const result = calculateSimulationScore(
      scenarios,
      answers,
    );

    if (!result.completed) {
      return false;
    }

    this.resultState.set({
      total: result.total,
      correct: result.correct,
      incorrect: result.incorrect,
      percentage: result.percentage,
      categories: result.categories,
    });

    return true;
  }

  clear(): void {
    this.resultState.set(null);
  }
}