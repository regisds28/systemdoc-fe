import type {
  ApiDocumentoAReceberResponse,
  ApiDocumentoAreaTrabalhoResponse,
  ApiDocumentoArquivadoResponse,
  ApiDocumentoEnviadoResponse,
  ApiDocumentoResponse,
} from '../types/api'
import type {
  DocumentoAReceber,
  DocumentoAreaTrabalho,
  DocumentoArquivado,
  DocumentoDetalhe,
  DocumentoEnviado,
} from '../types/models'
import { normalizarStatusDocumento } from '../utils/documentos'

function dataOuNulo(valor?: string | null): string | null {
  return typeof valor === 'string' && valor.trim().length > 0 ? valor : null
}

export function mapApiDocumentoDetalhe(api: ApiDocumentoResponse): DocumentoDetalhe {
  return {
    origem: 'detalhe',
    documentoId: api.documentoId,
    protocolo: api.protocolo,
    titulo: api.titulo,
    tipo: api.tipo,
    conteudo: api.conteudo,
    status: normalizarStatusDocumento(api.status),
    situacaoTramitacaoAtual: api.situacaoTramitacaoAtual,
    minuta: api.minuta,
    unidadeAtualId: api.unidadeAtualId,
    criadoEm: api.criadoEm,
    dataReferencia: dataOuNulo(api.criadoEm),
  }
}

export function mapApiDocumentoAreaTrabalho(api: ApiDocumentoAreaTrabalhoResponse): DocumentoAreaTrabalho {
  return {
    origem: 'area-trabalho',
    documentoId: api.documentoId,
    protocolo: api.protocolo,
    titulo: api.titulo,
    tipo: api.tipo,
    status: normalizarStatusDocumento(api.status),
    dataReferencia: null,
  }
}

export function mapApiDocumentoAReceber(api: ApiDocumentoAReceberResponse): DocumentoAReceber {
  return {
    origem: 'a-receber',
    tramitacaoId: api.tramitacaoId,
    documentoId: api.documentoId,
    protocolo: api.protocolo,
    titulo: api.titulo,
    tipo: api.tipo,
    status: normalizarStatusDocumento(api.status),
    dataReferencia: null,
  }
}

export function mapApiDocumentoEnviado(api: ApiDocumentoEnviadoResponse): DocumentoEnviado {
  const tramitadoEm = dataOuNulo(api.tramitado_em)
  const statusTramitacao = api.statusRecebimento ?? api.status_recebimento ?? api.status

  return {
    origem: 'enviados',
    documentoId: api.documentoId,
    protocolo: api.protocolo,
    titulo: api.titulo,
    tipo: api.tipo,
    unidadeTramitadora: api.unidade_tramitadora,
    tramitadoEm,
    status: normalizarStatusDocumento(statusTramitacao),
    dataReferencia: tramitadoEm,
  }
}

export function mapApiDocumentoArquivado(api: ApiDocumentoArquivadoResponse): DocumentoArquivado {
  return {
    origem: 'arquivados',
    documentoId: api.documentoId,
    protocolo: api.protocolo,
    titulo: api.titulo,
    tipo: api.tipo,
    status: normalizarStatusDocumento(api.status),
    dataReferencia: null,
  }
}
