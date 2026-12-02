import apiClient from './api'
import type { ApiTramitacaoResponse } from '../types/api'
import type { Tramitacao } from '../types/models'

function limparTextoOpcional(valor?: string | null): string | null {
  const texto = typeof valor === 'string' ? valor.trim() : ''
  return texto.length > 0 ? texto : null
}

export interface PayloadTramitacao {
  documentoId: string | number;
  unidadeOrigemId: string | number;
  unidadeDestinoId: string | number;
  despachante?: string;
  despacho?: string;
}

function mapApiTramitacao(api: ApiTramitacaoResponse): Tramitacao {
  return {
    id: api.id,
    documentoId: api.documentoId,
    unidadeOrigemId: api.unidadeOrigemId,
    unidadeDestinoId: api.unidadeDestinoId,
    despachante: api.despachante,
    despacho: api.despacho,
    statusRecebimento: api.statusRecebimento,
    tramitadoEm: api.tramitadoEm,
    recebidoEm: api.recebidoEm,
    recusadoEm: api.recusadoEm,
    justificativaRecusa: api.justificativaRecusa,
  }
}

export async function registrarTramitacaoProcesso(payload: PayloadTramitacao): Promise<Tramitacao> {
  if (!payload?.documentoId || !payload?.unidadeOrigemId || !payload?.unidadeDestinoId) {
    throw new Error('Documento, unidade de origem e unidade de destino sao obrigatorios para tramitacao.')
  }

  const { data } = await apiClient.post<ApiTramitacaoResponse>('/tramitacoes', {
    documentoId: payload.documentoId,
    unidadeOrigemId: payload.unidadeOrigemId,
    unidadeDestinoId: payload.unidadeDestinoId,
    despachante: limparTextoOpcional(payload.despachante),
    despacho: limparTextoOpcional(payload.despacho),
  })
  return mapApiTramitacao(data)
}

export async function receberTramitacao(tramitacaoId: string | number): Promise<Tramitacao> {
  const { data } = await apiClient.patch<ApiTramitacaoResponse>(`/tramitacoes/${tramitacaoId}/recebimentos`)
  return mapApiTramitacao(data)
}

export async function recusarTramitacao(tramitacaoId: string | number, justificativaRecusa: string): Promise<Tramitacao> {
  const texto = typeof justificativaRecusa === 'string' ? justificativaRecusa.trim() : ''

  if (!texto) {
    throw new Error('Justificativa de recusa e obrigatoria.')
  }

  const { data } = await apiClient.patch<ApiTramitacaoResponse>(`/tramitacoes/${tramitacaoId}/recusas`, {
    justificativaRecusa: texto,
  })
  return mapApiTramitacao(data)
}
