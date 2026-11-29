export type EducationCategory =
  | 'phishing'
  | 'privacy'
  | 'prevention';

export interface EducationalSection {
  readonly title: string;
  readonly text: string;
}

export interface EducationalContent {
  readonly id: number;
  readonly category: EducationCategory;
  readonly title: string;
  readonly description: string;
  readonly sections: readonly EducationalSection[];
  readonly recommendations: readonly string[];
}