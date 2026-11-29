export interface InstitutionOption {
  readonly id: number;
  readonly codigoEmec: number | null;
  readonly nome: string;
  readonly sigla: string;
  readonly categoria: 'PUBLICA' | 'PRIVADA';
  readonly uf: string;
}

export interface RegistrationRequest {
  readonly email: string;
  readonly password: string;
  readonly institutionId: number;
}

export interface RegistrationResponse {
  readonly mensagem: string;
}