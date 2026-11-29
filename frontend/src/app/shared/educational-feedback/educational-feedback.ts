import {
  Component,
  computed,
  input,
} from '@angular/core';

import {
  PhishingScenario,
  ScenarioClassification,
} from '../../models/phishing-scenario';

@Component({
  selector: 'app-educational-feedback',
  templateUrl: './educational-feedback.html',
  styleUrl: './educational-feedback.css',
})
export class EducationalFeedback {
  readonly scenario = input.required<PhishingScenario>();

  readonly answer =
    input.required<ScenarioClassification>();

  protected readonly isCorrect = computed(
    () => this.answer() === this.scenario().classification,
  );

  protected readonly correctClassification = computed(
    () =>
      this.scenario().classification === 'legitimate'
        ? 'Legítimo'
        : 'Suspeito',
  );

  protected readonly selectedClassification = computed(
    () =>
      this.answer() === 'legitimate'
        ? 'Legítimo'
        : 'Suspeito',
  );

  protected readonly indicatorTitle = computed(
    () =>
      this.scenario().classification === 'suspicious'
        ? 'Sinais de alerta identificados'
        : 'Elementos observados na situação',
  );
}