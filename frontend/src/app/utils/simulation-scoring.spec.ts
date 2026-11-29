import {
  calculateSimulationScore,
} from './simulation-scoring';

import {
  PHISHING_SCENARIOS,
} from '../data/phishing-scenarios';

import type {
  SimulationAnswer,
} from '../models/simulation-answer';

import type {
  ScenarioClassification,
} from '../models/phishing-scenario';

describe('calculateSimulationScore', () => {
  const correctAnswers: readonly SimulationAnswer[] =
    PHISHING_SCENARIOS.map((scenario) => ({
      scenarioId: scenario.id,
      classification: scenario.classification,
    }));

  it('should calculate a perfect score', () => {
    const result = calculateSimulationScore(
      PHISHING_SCENARIOS,
      correctAnswers,
    );

    expect(result.total).toBe(10);
    expect(result.correct).toBe(10);
    expect(result.incorrect).toBe(0);
    expect(result.percentage).toBe(100);
    expect(result.completed).toBe(true);
  });

  it('should calculate a zero score', () => {
    const answers: SimulationAnswer[] =
      PHISHING_SCENARIOS.map((scenario) => ({
        scenarioId: scenario.id,
        classification:
          scenario.classification === 'legitimate'
            ? 'suspicious'
            : 'legitimate',
      }));

    const result = calculateSimulationScore(
      PHISHING_SCENARIOS,
      answers,
    );

    expect(result.correct).toBe(0);
    expect(result.incorrect).toBe(10);
    expect(result.percentage).toBe(0);
    expect(result.completed).toBe(true);
  });

  it('should calculate a mixed score', () => {
    const answers: SimulationAnswer[] =
      PHISHING_SCENARIOS.map((scenario, index) => ({
        scenarioId: scenario.id,
        classification:
          index < 8
            ? scenario.classification
            : scenario.classification === 'legitimate'
              ? 'suspicious'
              : 'legitimate',
      }));

    const result = calculateSimulationScore(
      PHISHING_SCENARIOS,
      answers,
    );

    expect(result.correct).toBe(8);
    expect(result.incorrect).toBe(2);
    expect(result.percentage).toBe(80);
  });

  it('should calculate category results', () => {
    const result = calculateSimulationScore(
      PHISHING_SCENARIOS,
      correctAnswers,
    );

    expect(result.categories.length).toBe(3);

    expect(
      result.categories.every(
        (category) => category.percentage === 100,
      ),
    ).toBe(true);

    expect(
      result.categories.reduce(
        (total, category) => total + category.total,
        0,
      ),
    ).toBe(10);
  });

  it('should handle empty simulations', () => {
    const result = calculateSimulationScore([], []);

    expect(result.total).toBe(0);
    expect(result.correct).toBe(0);
    expect(result.incorrect).toBe(0);
    expect(result.percentage).toBe(0);
    expect(result.completed).toBe(false);
  });

  it('should handle incomplete simulations', () => {
    const result = calculateSimulationScore(
      PHISHING_SCENARIOS,
      correctAnswers.slice(0, 5),
    );

    expect(result.total).toBe(10);
    expect(result.correct).toBe(5);
    expect(result.incorrect).toBe(0);
    expect(result.percentage).toBe(50);
    expect(result.completed).toBe(false);
  });

  it('should reject duplicate answers', () => {
    const answers = [...correctAnswers];

    answers[1] = answers[0];

    const result = calculateSimulationScore(
      PHISHING_SCENARIOS,
      answers,
    );

    expect(result.completed).toBe(false);
    expect(result.reviewedAnswers.length).toBe(9);
  });

  it('should reject unknown scenario identifiers', () => {
    const answers = [...correctAnswers];

    answers[0] = {
      scenarioId: -999,
      classification: 'legitimate',
    };

    const result = calculateSimulationScore(
      PHISHING_SCENARIOS,
      answers,
    );

    expect(result.completed).toBe(false);
    expect(result.reviewedAnswers.length).toBe(9);
  });

  it('should reject invalid classifications', () => {
    const answers = [...correctAnswers];

    answers[0] = {
      scenarioId: answers[0].scenarioId,
      classification:
        'invalid' as ScenarioClassification,
    };

    const result = calculateSimulationScore(
      PHISHING_SCENARIOS,
      answers,
    );

    expect(result.completed).toBe(false);
    expect(result.reviewedAnswers.length).toBe(9);
  });

  it('should reject duplicate scenario identifiers', () => {
    const scenarios = [...PHISHING_SCENARIOS];

    scenarios[1] = scenarios[0];

    const result = calculateSimulationScore(
      scenarios,
      correctAnswers,
    );

    expect(result.completed).toBe(false);
  });

  it('should support answers in a different order', () => {
    const result = calculateSimulationScore(
      PHISHING_SCENARIOS,
      [...correctAnswers].reverse(),
    );

    expect(result.completed).toBe(true);
    expect(result.percentage).toBe(100);
  });

  it('should not modify the original inputs', () => {
    const scenarios = Object.freeze([
      ...PHISHING_SCENARIOS,
    ]);

    const answers = Object.freeze([
      ...correctAnswers,
    ]);

    calculateSimulationScore(scenarios, answers);

    expect(scenarios).toEqual(PHISHING_SCENARIOS);
    expect(answers).toEqual(correctAnswers);
  });
});