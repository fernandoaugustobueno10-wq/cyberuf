import type {
  SimulationAnswer
} from './simulation-answer';

export interface TrainingRequest {
  readonly tentativaId: string;
  readonly versao: 'phishing-v1';
  readonly respostas: readonly SimulationAnswer[];
}

export interface TrainingResponse {
  readonly id: string;
  readonly tentativaId: string;
  readonly versao: string;
  readonly total: number;
  readonly acertos: number;
  readonly erros: number;
  readonly percentual: number;
  readonly concluidoEm: string;
}