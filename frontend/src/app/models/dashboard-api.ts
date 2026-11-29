export interface DashboardIndicator {
  readonly participantes: number;
  readonly mediaPercentual: number;
}

export interface InstitutionIndicator extends DashboardIndicator {
  readonly id: number;
  readonly nome: string;
  readonly sigla: string;
  readonly uf: string;
  readonly categoria: 'PUBLICA' | 'PRIVADA';
}

export interface DashboardResponse {
  readonly versao: string;
  readonly minimoParticipantes: number;
  readonly geral: DashboardIndicator | null;
  readonly publicas: DashboardIndicator | null;
  readonly privadas: DashboardIndicator | null;
  readonly instituicoes: readonly InstitutionIndicator[];
}