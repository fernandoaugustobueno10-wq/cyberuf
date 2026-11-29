import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import { EducationalFeedback } from './educational-feedback';

import { PHISHING_SCENARIOS } from '../../data/phishing-scenarios';

import {
  PhishingScenario,
  ScenarioClassification,
} from '../../models/phishing-scenario';

describe('EducationalFeedback', () => {
  let fixture: ComponentFixture<EducationalFeedback>;
  let element: HTMLElement;

  const suspiciousScenario = PHISHING_SCENARIOS[0];
  const legitimateScenario = PHISHING_SCENARIOS[1];

  function configureFeedback(
    scenario: PhishingScenario,
    answer: ScenarioClassification,
  ): void {
    fixture.componentRef.setInput('scenario', scenario);
    fixture.componentRef.setInput('answer', answer);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EducationalFeedback],
    }).compileComponents();

    fixture = TestBed.createComponent(
      EducationalFeedback,
    );

    element = fixture.nativeElement;
  });

  it('should create the feedback component', () => {
    configureFeedback(
      suspiciousScenario,
      'suspicious',
    );

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display correct feedback for a suspicious scenario', () => {
    configureFeedback(
      suspiciousScenario,
      'suspicious',
    );

    expect(element.textContent)
      .toContain('Resposta correta!');
  });

  it('should display incorrect feedback for a wrong answer', () => {
    configureFeedback(
      suspiciousScenario,
      'legitimate',
    );

    expect(element.textContent)
      .toContain('Resposta incorreta');
  });

  it('should recognize a correct legitimate classification', () => {
    configureFeedback(
      legitimateScenario,
      'legitimate',
    );

    expect(element.textContent)
      .toContain('Resposta correta!');
  });

  it('should display the correct classification', () => {
    configureFeedback(
      suspiciousScenario,
      'legitimate',
    );

    const classification = element.querySelector(
      '[data-testid="correct-classification"]',
    );

    expect(classification?.textContent?.trim())
      .toBe('Suspeito');
  });

  it('should display the educational explanation', () => {
    configureFeedback(
      suspiciousScenario,
      'suspicious',
    );

    const explanation = element.querySelector(
      '[data-testid="explanation"]',
    );

    expect(explanation?.textContent?.trim())
      .toBe(suspiciousScenario.explanation);
  });

  it('should display all educational indicators', () => {
    configureFeedback(
      suspiciousScenario,
      'suspicious',
    );

    const indicators = element.querySelectorAll(
      '.indicators-list li',
    );

    expect(indicators.length)
      .toBe(suspiciousScenario.indicators.length);

    suspiciousScenario.indicators.forEach(
      (indicator, index) => {
        expect(indicators[index].textContent)
          .toContain(indicator);
      },
    );
  });

  it('should display the recommended action', () => {
    configureFeedback(
      suspiciousScenario,
      'suspicious',
    );

    const recommendation = element.querySelector(
      '[data-testid="recommendation"]',
    );

    expect(recommendation?.textContent?.trim())
      .toBe(suspiciousScenario.recommendation);
  });

  it('should update feedback when the inputs change', () => {
    configureFeedback(
      suspiciousScenario,
      'legitimate',
    );

    expect(element.textContent)
      .toContain('Resposta incorreta');

    configureFeedback(
      legitimateScenario,
      'legitimate',
    );

    expect(element.textContent)
      .toContain('Resposta correta!');
  });
});