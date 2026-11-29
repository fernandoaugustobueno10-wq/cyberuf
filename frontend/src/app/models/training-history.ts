import type {
  TrainingResponse
} from './training-api';

export interface TrainingHistoryResponse {
  readonly pagina: number;
  readonly tamanho: number;
  readonly temProxima: boolean;
  readonly resultados: readonly TrainingResponse[];
}