export type DocumentoStatus =
  | 'ATIVO'
  | 'ASSINADO'
  | 'ARQUIVADO'
  | 'ENVIADO'
  | 'PENDENTE_RECEBIMENTO'
  | 'RECEBIDA'
  | 'RECUSADA'
  | null;

export interface Unidade {
  id: string;
  sigla: string;
  nome: string;
  ativa: boolean;
  criadaEm: string | null;
}

export interface DocumentoLinhaBase {
  documentoId: string;
  protocolo: string;
  titulo: string;
  tipo: string;
  status: DocumentoStatus;
  dataReferencia: string | null;
}

export interface DocumentoAreaTrabalho extends DocumentoLinhaBase {
  origem: 'area-trabalho';
}

export interface DocumentoAReceber extends DocumentoLinhaBase {
  origem: 'a-receber';
  tramitacaoId: string;
}

export interface DocumentoEnviado extends DocumentoLinhaBase {
  origem: 'enviados';
  unidadeTramitadora: string | null;
  tramitadoEm: string | null;
}

export interface DocumentoArquivado extends DocumentoLinhaBase {
  origem: 'arquivados';
}

export interface DocumentoDetalhe extends DocumentoLinhaBase {
  origem: 'detalhe';
  conteudo: string;
  situacaoTramitacaoAtual: string | null;
  minuta: boolean;
  unidadeAtualId: string;
  criadoEm: string;
}

export type DocumentoLinha =
  | DocumentoAreaTrabalho
  | DocumentoAReceber
  | DocumentoEnviado
  | DocumentoArquivado
  | DocumentoDetalhe;

export type DocumentoAreaTrabalhoLinha = DocumentoAreaTrabalho | DocumentoDetalhe;

export type DocumentoPastaLinha = DocumentoAReceber | DocumentoEnviado | DocumentoArquivado;

export interface Tramitacao {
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
