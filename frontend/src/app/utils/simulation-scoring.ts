import type {
  PhishingScenario,
  ScenarioClassification,
  ScenarioType,
} from '../models/phishing-scenario';

import type {
  SimulationAnswer,
} from '../models/simulation-answer';

export interface ReviewedAnswer {
  readonly scenario: PhishingScenario;
  readonly answer: ScenarioClassification;
  readonly correct: boolean;
}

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

export interface ScoringResult extends SessionResult {
  readonly reviewedAnswers: readonly ReviewedAnswer[];
  readonly completed: boolean;
}

const SCENARIO_TYPES: readonly {
  type: ScenarioType;
  label: string;
}[] = [
  { type: 'email', label: 'E-mails' },
  { type: 'message', label: 'Mensagens' },
  { type: 'website', label: 'Páginas web' },
];

function calculatePercentage(
  correct: number,
  total: number,
): number {
  return total === 0
    ? 0
    : Math.round((correct / total) * 100);
}

function isValidClassification(
  value: unknown,
): value is ScenarioClassification {
  return (
    value === 'legitimate' ||
    value === 'suspicious'
  );
}

export function calculateSimulationScore(
  scenarios: readonly PhishingScenario[],
  answers: readonly SimulationAnswer[],
): ScoringResult {
  const scenarioIds = new Set(
    scenarios.map((scenario) => scenario.id),
  );

  const answersById = new Map<
    number,
    ScenarioClassification
  >();

  let validAnswers = true;

  for (const answer of answers) {
    if (
      !scenarioIds.has(answer.scenarioId) ||
      !isValidClassification(answer.classification) ||
      answersById.has(answer.scenarioId)
    ) {
      validAnswers = false;
      continue;
    }

    answersById.set(
      answer.scenarioId,
      answer.classification,
    );
  }

  const reviewedAnswers: ReviewedAnswer[] = [];
  const reviewedIds = new Set<number>();

  for (const scenario of scenarios) {
    if (reviewedIds.has(scenario.id)) {
      continue;
    }

    const answer = answersById.get(scenario.id);

    if (answer === undefined) {
      continue;
    }

    reviewedIds.add(scenario.id);

    reviewedAnswers.push({
      scenario,
      answer,
      correct: answer === scenario.classification,
    });
  }

  const total = scenarios.length;

  const correct = reviewedAnswers.filter(
    (item) => item.correct,
  ).length;

  const incorrect =
    reviewedAnswers.length - correct;

  const categories = SCENARIO_TYPES.map(
    ({ type, label }) => {
      const categoryTotal = scenarios.filter(
        (scenario) => scenario.type === type,
      ).length;

      const categoryCorrect =
        reviewedAnswers.filter(
          (item) =>
            item.scenario.type === type &&
            item.correct,
        ).length;

      return {
        label,
        correct: categoryCorrect,
        total: categoryTotal,
        percentage: calculatePercentage(
          categoryCorrect,
          categoryTotal,
        ),
      };
    },
  );

  const completed =
    total > 0 &&
    validAnswers &&
    scenarioIds.size === total &&
    answers.length === total &&
    reviewedAnswers.length === total;

  return {
    total,
    correct,
    incorrect,
    percentage: calculatePercentage(correct, total),
    categories,
    reviewedAnswers,
    completed,
  };
}