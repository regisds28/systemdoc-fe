import clienteApi from './api'
import { receberTramitacao, recusarTramitacao } from './tramitacoesService'
import {
  mapApiDocumentoAReceber,
  mapApiDocumentoAreaTrabalho,
  mapApiDocumentoArquivado,
  mapApiDocumentoDetalhe,
  mapApiDocumentoEnviado,
} from '../mappers/documentosMapper'
import type {
  ApiDocumentoAReceberResponse,
  ApiDocumentoAreaTrabalhoResponse,
  ApiDocumentoArquivadoResponse,
  ApiDocumentoEnviadoResponse,
  ApiDocumentoResponse,
} from '../types/api'
import type {
  PayloadCriacaoDocumento,
  PayloadEdicaoDocumento,
} from '../types/actions'
import type { DocumentoDetalhe, DocumentoLinha } from '../types/models'

interface OpcoesBusca {
  recebido?: boolean
  status?: string
}

function resolverEndpointDocumentos(unidadeId: string, { recebido, status }: OpcoesBusca = {}): string {
  if (status === 'ARQUIVADO') {
    return `/documentos/unidades/${unidadeId}/arquivados`
  }

  if (recebido === false) {
    return `/documentos/unidades/${unidadeId}/pendentes-recebimento`
  }

  return `/documentos/unidades/${unidadeId}/ativos`
}

function extrairLista<T>(payload: T[] | { content?: T[] } | null | undefined): T[] {
  if (Array.isArray(payload)) {
    return payload
  }

  if (Array.isArray(payload?.content)) {
    return payload.content
  }

  return []
}

export async function buscarDocumentos(unidadeId: string, opcoes: OpcoesBusca = {}): Promise<DocumentoLinha[]> {
  const endpointRoute = resolverEndpointDocumentos(unidadeId, opcoes)
  const { data } = await clienteApi.get(endpointRoute)

  if (opcoes.status === 'ARQUIVADO') {
    return extrairLista<ApiDocumentoArquivadoResponse>(data).map(mapApiDocumentoArquivado)
  }

  if (opcoes.recebido === false) {
    return extrairLista<ApiDocumentoAReceberResponse>(data).map(mapApiDocumentoAReceber)
  }

  return extrairLista<ApiDocumentoAreaTrabalhoResponse>(data).map(mapApiDocumentoAreaTrabalho)
}

export async function buscarDocumentosEnviados(unidadeId: string): Promise<DocumentoLinha[]> {
  const { data } = await clienteApi.get(`/documentos/unidades/${unidadeId}/enviados`)
  return extrairLista<ApiDocumentoEnviadoResponse>(data).map(mapApiDocumentoEnviado)
}

export async function buscarDocumentoDetalhe(documentoId: string): Promise<DocumentoDetalhe> {
  const { data } = await clienteApi.get<ApiDocumentoResponse>(`/documentos/${documentoId}`)
  return mapApiDocumentoDetalhe(data)
}

export async function criarDocumento(payload: PayloadCriacaoDocumento & {
  unidadeAtualId: string
  unidadeId?: string
}): Promise<DocumentoDetalhe> {
  const { data } = await clienteApi.post<ApiDocumentoResponse>('/documentos', {
    unidadeAtualId: payload.unidadeAtualId || payload.unidadeId,
    protocolo: payload.protocolo?.trim() || '',
    titulo: payload.titulo.trim(),
    tipo: payload.tipo,
    conteudo: payload.conteudo.trim(),
  })
  return mapApiDocumentoDetalhe(data)
}

export async function receberDocumento(tramitacaoId: string) {
  if (!tramitacaoId) {
    throw new Error('Identificador da tramitacao nao informado.')
  }

  return receberTramitacao(tramitacaoId)
}

export async function recusarDocumento(tramitacaoId: string, payload: { motivo: string }) {
  if (!tramitacaoId) {
    throw new Error('Identificador da tramitacao nao informado.')
  }

  return recusarTramitacao(tramitacaoId, payload.motivo)
}

export async function editarDocumento(
  documentoId: string,
  payload: Omit<PayloadEdicaoDocumento, 'documentoId'>,
): Promise<DocumentoDetalhe> {
  const { data } = await clienteApi.patch<ApiDocumentoResponse>(`/documentos/${documentoId}`, {
    titulo: payload.titulo,
    tipo: payload.tipo,
    conteudo: payload.conteudo,
  })
  return mapApiDocumentoDetalhe(data)
}

export async function arquivarDocumento(documentoId: string): Promise<void> {
  await clienteApi.patch(`/documentos/${documentoId}/arquivar`)
}
