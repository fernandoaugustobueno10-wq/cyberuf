export type ScenarioType = 'email' | 'message' | 'website';

export type ScenarioClassification = 'legitimate' | 'suspicious';

export type ScenarioDifficulty = 'easy' | 'medium' | 'hard';

export interface PhishingScenario {
  readonly id: number;
  readonly type: ScenarioType;
  readonly difficulty: ScenarioDifficulty;
  readonly title: string;
  readonly sender: string;
  readonly subject: string;
  readonly content: string;
  readonly displayedUrl?: string;
  readonly classification: ScenarioClassification;
  readonly explanation: string;
  readonly indicators: readonly string[];
  readonly recommendation: string;
}