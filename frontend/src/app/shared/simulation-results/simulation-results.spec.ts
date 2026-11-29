import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import { SimulationResults } from './simulation-results';

import {
  PHISHING_SCENARIOS,
} from '../../data/phishing-scenarios';

import type {
  SimulationAnswer,
} from '../../models/simulation-answer';

describe('SimulationResults', () => {
  let fixture: ComponentFixture<SimulationResults>;
  let element: HTMLElement;

  const correctAnswers: SimulationAnswer[] =
    PHISHING_SCENARIOS.map((scenario) => ({
      scenarioId: scenario.id,
      classification: scenario.classification,
    }));

  function configure(
    answers: readonly SimulationAnswer[],
  ): void {
    fixture.componentRef.setInput(
      'scenarios',
      PHISHING_SCENARIOS,
    );

    fixture.componentRef.setInput(
      'answers',
      answers,
    );

    fixture.detectChanges();
  }

  function getText(testId: string): string {
    return (
      element
        .querySelector(`[data-testid="${testId}"]`)
        ?.textContent?.trim() ?? ''
    );
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SimulationResults],
    }).compileComponents();

    fixture =
      TestBed.createComponent(SimulationResults);

    element = fixture.nativeElement;
  });

  it('should create the results component', () => {
    configure(correctAnswers);

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should calculate a perfect score', () => {
    configure(correctAnswers);

    expect(getText('percentage')).toBe('100%');
    expect(getText('correct-count')).toBe('10');
    expect(getText('incorrect-count')).toBe('0');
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

    configure(answers);

    expect(getText('percentage')).toBe('0%');
    expect(getText('correct-count')).toBe('0');
    expect(getText('incorrect-count')).toBe('10');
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

    configure(answers);

    expect(getText('percentage')).toBe('80%');
    expect(getText('correct-count')).toBe('8');
    expect(getText('incorrect-count')).toBe('2');
  });

  it('should display the total number of scenarios', () => {
    configure(correctAnswers);

    expect(getText('total-count')).toBe('10');
  });

  it('should display all three categories', () => {
    configure(correctAnswers);

    expect(
      element.querySelectorAll('.category-item').length,
    ).toBe(3);
  });

  it('should display every reviewed answer', () => {
    configure(correctAnswers);

    expect(
      element.querySelectorAll('.review-item').length,
    ).toBe(10);
  });

  it('should handle empty scenarios', () => {
    fixture.componentRef.setInput('scenarios', []);
    fixture.componentRef.setInput('answers', []);

    fixture.detectChanges();

    expect(getText('percentage')).toBe('0%');
    expect(getText('correct-count')).toBe('0');
    expect(getText('incorrect-count')).toBe('0');
  });

  it('should emit a restart event', () => {
    configure(correctAnswers);

    let restarted = false;

    fixture.componentInstance.restart.subscribe(() => {
      restarted = true;
    });

    element
      .querySelector<HTMLButtonElement>(
        '[data-testid="reset"]',
      )
      ?.click();

    expect(restarted).toBe(true);
  });
});