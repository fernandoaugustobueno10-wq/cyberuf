import { AuthSession } from '../../services/auth-session';
import { DashboardApi } from '../../services/dashboard-api';

import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import { provideRouter } from '@angular/router';

import { Dashboard } from './dashboard';

import {
  SimulationSession,
} from '../../services/simulation-session';

import {
  PHISHING_SCENARIOS,
} from '../../data/phishing-scenarios';

describe('Dashboard', () => {
  let fixture: ComponentFixture<Dashboard>;
  let element: HTMLElement;
  let session: SimulationSession;

  beforeEach(async () => {
    await TestBed.overrideProvider(AuthSession, {
      useValue: {
        profile: () => null,
        authenticated: () => false,
        loading: () => false,
        status: () => 'guest'
      }
    });

    TestBed.overrideProvider(DashboardApi, {
      useValue: {
        consultar: () => {
          throw new Error('Visitante nao deve consultar indicadores.');
        }
      }
    });

TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [provideRouter([])],
    }).compileComponents();

    session = TestBed.inject(SimulationSession);

    fixture = TestBed.createComponent(Dashboard);
    element = fixture.nativeElement;

    fixture.detectChanges();
  });

  function completeTraining(): void {
    session.saveResult(
      PHISHING_SCENARIOS,
      PHISHING_SCENARIOS.map((scenario) => ({
        scenarioId: scenario.id,
        classification: scenario.classification,
      })),
    );

    fixture.detectChanges();
  }

  it('should create the dashboard', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display an empty session message', () => {
    expect(
      element.querySelector(
        '[data-testid="empty-session"]',
      ),
    ).toBeTruthy();
  });

  it('should provide a link to the simulator', () => {
    const link = element.querySelector(
      '[data-testid="start-training"]',
    );

    expect(link?.getAttribute('href'))
      .toBe('/simulador');
  });

  it('should display four research indicators', () => {
    expect(
      element.querySelectorAll('.research-card').length,
    ).toBe(4);
  });

  it('should identify research data as unavailable', () => {
    expect(element.textContent)
      .toContain('Aguardando dados');
  });

  it('should display completed simulation results', () => {
    completeTraining();

    expect(
      element.querySelector(
        '[data-testid="percentage"]',
      )?.textContent?.trim(),
    ).toBe('100%');

    expect(
      element.querySelector(
        '[data-testid="correct"]',
      )?.textContent?.trim(),
    ).toBe('10');

    expect(
      element.querySelector(
        '[data-testid="incorrect"]',
      )?.textContent?.trim(),
    ).toBe('0');
  });

  it('should display results for three categories', () => {
    completeTraining();

    expect(
      element.querySelectorAll('.category-item').length,
    ).toBe(3);
  });

  it('should remove the empty state after training', () => {
    completeTraining();

    expect(
      element.querySelector(
        '[data-testid="empty-session"]',
      ),
    ).toBeNull();
  });
});