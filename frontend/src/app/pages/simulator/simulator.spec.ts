import { AuthSession } from '../../services/auth-session';
import { TrainingApi } from '../../services/training-api';

import {
  ComponentFixture,
  TestBed,
} from '@angular/core/testing';

import { Simulator } from './simulator';

describe('Simulator', () => {
  let fixture: ComponentFixture<Simulator>;
  let element: HTMLElement;

  function getButton(testId: string): HTMLButtonElement {
    const button = element.querySelector<HTMLButtonElement>(
      `[data-testid="${testId}"]`,
    );

    if (!button) {
      throw new Error(`Button not found: ${testId}`);
    }

    return button;
  }

  function clickButton(testId: string): void {
    getButton(testId).click();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.overrideProvider(AuthSession, {
      useValue: {
        profile: () => null
      }
    });

    TestBed.overrideProvider(TrainingApi, {
      useValue: {
        registrar: () => {
          throw new Error('Visitante nao deve salvar no servidor.');
        }
      }
    });

TestBed.configureTestingModule({
      imports: [Simulator],
    }).compileComponents();

    fixture = TestBed.createComponent(Simulator);
    element = fixture.nativeElement;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create the simulator', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should display the introduction initially', () => {
    expect(element.textContent)
      .toContain('Iniciar treinamento');

    expect(element.querySelector('.scenario-card'))
      .toBeNull();
  });

  it('should start the simulation', () => {
    clickButton('start');

    expect(element.querySelector('.scenario-card'))
      .toBeTruthy();

    expect(element.querySelector('progress')?.max)
      .toBe(10);

    expect(element.querySelector('progress')?.value)
      .toBe(0);
  });

  it('should register a classification', () => {
    clickButton('start');
    clickButton('suspicious');

    expect(element.textContent)
      .toContain('Resposta registrada');

    expect(element.querySelector('progress')?.value)
      .toBe(1);
  });

  it('should prevent duplicate classifications', () => {
    clickButton('start');
    clickButton('legitimate');

    expect(getButton('legitimate').disabled)
      .toBe(true);

    expect(getButton('suspicious').disabled)
      .toBe(true);

    getButton('suspicious').click();
    fixture.detectChanges();

    expect(element.querySelector('progress')?.value)
      .toBe(1);
  });

  it('should only advance after an answer', () => {
    clickButton('start');

    expect(element.querySelector('[data-testid="next"]'))
      .toBeNull();

    clickButton('legitimate');
    clickButton('next');

    expect(element.querySelector('.progress-header')?.textContent)
      .toMatch(/Cenário\s+2\s+de\s+10/);

    expect(element.querySelector('progress')?.value)
      .toBe(1);

    expect(getButton('legitimate').disabled)
      .toBe(false);
  });

  it('should complete all ten scenarios', () => {
    clickButton('start');

    for (let index = 0; index < 10; index++) {
      clickButton('legitimate');
      clickButton('next');
    }

    expect(element.textContent)
      .toContain('Treinamento concluído!');

    expect(
      element.querySelector('app-simulation-results'),
    ).toBeTruthy();

    expect(
      element
        .querySelector('[data-testid="percentage"]')
        ?.textContent?.trim(),
    ).toBe('50%');
  });

  it('should reset the simulation', () => {
    clickButton('start');

    for (let index = 0; index < 10; index++) {
      clickButton('suspicious');
      clickButton('next');
    }

    clickButton('reset');

    expect(getButton('start')).toBeTruthy();

    clickButton('start');

    expect(element.querySelector('progress')?.value)
      .toBe(0);

    expect(element.querySelector('.progress-header')?.textContent)
      .toMatch(/Cenário\s+1\s+de\s+10/);
  });
});