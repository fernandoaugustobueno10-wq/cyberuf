import type {
  ScenarioClassification,
} from './phishing-scenario';

export interface SimulationAnswer {
  readonly scenarioId: number;
  readonly classification: ScenarioClassification;
}