import type {
  ApiDocumentoAReceberResponse,
  ApiDocumentoAreaTrabalhoResponse,
  ApiDocumentoResponse,
  ApiTramitacaoResponse,
  ApiUnidadeResponse,
} from '../types/api'

export function criarApiDocumentoAreaTrabalho(
  overrides: Partial<ApiDocumentoAreaTrabalhoResponse> = {},
): ApiDocumentoAreaTrabalhoResponse {
  return {
    documentoId: 'doc-1',
    protocolo: 'PROC-001',
    titulo: 'Documento de teste',
    tipo: 'Ofício',
    status: 'ATIVO',
    ...overrides,
  }
}

export function criarApiDocumentoDetalhe(
  overrides: Partial<ApiDocumentoResponse> = {},
): ApiDocumentoResponse {
  return {
    documentoId: 'doc-1',
    protocolo: 'PROC-001',
    titulo: 'Documento detalhado',
    tipo: 'Ofício',
    conteudo: 'Conteúdo original',
    status: 'ATIVO',
    situacaoTramitacaoAtual: null,
    minuta: true,
    unidadeAtualId: '1',
    criadoEm: '2026-03-13T10:00:00Z',
    ...overrides,
  }
}

export function criarApiDocumentoAReceber(
  overrides: Partial<ApiDocumentoAReceberResponse> = {},
): ApiDocumentoAReceberResponse {
  return {
    tramitacaoId: 'tram-1',
    documentoId: 'doc-1',
    protocolo: 'PROC-001',
    titulo: 'Documento pendente',
    tipo: 'Ofício',
    status: 'ATIVO',
    ...overrides,
  }
}

export function criarApiTramitacao(
  overrides: Partial<ApiTramitacaoResponse> = {},
): ApiTramitacaoResponse {
  return {
    id: 'tram-1',
    documentoId: 'doc-1',
    unidadeOrigemId: '1',
    unidadeDestinoId: '2',
    despachante: 'DCO',
    despacho: null,
    statusRecebimento: 'PENDENTE_RECEBIMENTO',
    tramitadoEm: '2026-03-13T10:30:00Z',
    recebidoEm: null,
    recusadoEm: null,
    justificativaRecusa: null,
    ...overrides,
  }
}

export function criarApiUnidade(
  overrides: Partial<ApiUnidadeResponse> = {},
): ApiUnidadeResponse {
  return {
    id: '1',
    sigla: 'DCO',
    nome: 'Diretoria de Comunicação',
    ativa: true,
    criadaEm: '2026-03-13T10:00:00Z',
    ...overrides,
  }
}
