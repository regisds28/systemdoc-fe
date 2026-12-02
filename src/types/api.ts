export interface ApiPagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface ApiUnidadeResponse {
  id: string;
  sigla: string;
  nome: string;
  ativa: boolean;
  criadaEm: string;
}

export interface ApiDocumentoResponse {
  documentoId: string;
  protocolo: string;
  titulo: string;
  tipo: string;
  conteudo: string;
  status: string | null;
  situacaoTramitacaoAtual: string | null;
  minuta: boolean;
  unidadeAtualId: string;
  criadoEm: string;
}

export interface ApiDocumentoAreaTrabalhoResponse {
  documentoId: string;
  protocolo: string;
  titulo: string;
  tipo: string;
  status: string | null;
}

export interface ApiDocumentoAReceberResponse {
  tramitacaoId: string;
  documentoId: string;
  protocolo: string;
  titulo: string;
  tipo: string;
  status: string | null;
}

export interface ApiDocumentoEnviadoResponse {
  documentoId: string;
  protocolo: string;
  titulo: string;
  tipo: string;
  unidade_tramitadora: string | null;
  tramitado_em: string | null;
  status: string | null;
  statusRecebimento?: string | null;
  status_recebimento?: string | null;
}

export interface ApiDocumentoArquivadoResponse {
  documentoId: string;
  protocolo: string;
  titulo: string;
  tipo: string;
  status: string | null;
}

export interface ApiTramitacaoResponse {
  id: string;
  documentoId: string;
  unidadeOrigemId: string;
  unidadeDestinoId: string;
  despachante: string | null;
  despacho: string | null;
  statusRecebimento: string;
  tramitadoEm: string;
  recebidoEm: string | null;
  recusadoEm: string | null;
  justificativaRecusa: string | null;
}
