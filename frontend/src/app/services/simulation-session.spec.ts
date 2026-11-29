import { TestBed } from '@angular/core/testing';

import { SimulationSession } from './simulation-session';

import {
  PHISHING_SCENARIOS,
} from '../data/phishing-scenarios';

import type {
  SimulationAnswer,
} from '../models/simulation-answer';

describe('SimulationSession', () => {
  let service: SimulationSession;

  const correctAnswers: SimulationAnswer[] =
    PHISHING_SCENARIOS.map((scenario) => ({
      scenarioId: scenario.id,
      classification: scenario.classification,
    }));

  beforeEach(() => {
    TestBed.configureTestingModule({});

    service = TestBed.inject(SimulationSession);
  });

  it('should start without results', () => {
    expect(service.result()).toBeNull();
  });

  it('should save a completed simulation', () => {
    const saved = service.saveResult(
      PHISHING_SCENARIOS,
      correctAnswers,
    );

    expect(saved).toBe(true);
    expect(service.result()?.percentage).toBe(100);
    expect(service.result()?.correct).toBe(10);
    expect(service.result()?.incorrect).toBe(0);
  });

  it('should calculate incorrect answers', () => {
    const answers: SimulationAnswer[] =
      PHISHING_SCENARIOS.map((scenario) => ({
        scenarioId: scenario.id,
        classification:
          scenario.classification === 'legitimate'
            ? 'suspicious'
            : 'legitimate',
      }));

    service.saveResult(
      PHISHING_SCENARIOS,
      answers,
    );

    expect(service.result()?.percentage).toBe(0);
    expect(service.result()?.incorrect).toBe(10);
  });

  it('should calculate results by category', () => {
    service.saveResult(
      PHISHING_SCENARIOS,
      correctAnswers,
    );

    const categories = service.result()?.categories;

    expect(categories?.length).toBe(3);

    expect(
      categories?.every(
        (category) => category.percentage === 100,
      ),
    ).toBe(true);
  });

  it('should reject incomplete simulations', () => {
    const saved = service.saveResult(
      PHISHING_SCENARIOS,
      correctAnswers.slice(0, 5),
    );

    expect(saved).toBe(false);
    expect(service.result()).toBeNull();
  });

  it('should reject duplicate answers', () => {
    const answers = [...correctAnswers];

    answers[1] = answers[0];

    expect(
      service.saveResult(
        PHISHING_SCENARIOS,
        answers,
      ),
    ).toBe(false);
  });

  it('should reject empty simulations', () => {
    expect(service.saveResult([], [])).toBe(false);
    expect(service.result()).toBeNull();
  });

  it('should clear the current result', () => {
    service.saveResult(
      PHISHING_SCENARIOS,
      correctAnswers,
    );

    service.clear();

    expect(service.result()).toBeNull();
  });
});