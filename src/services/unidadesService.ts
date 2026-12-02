import clienteApi from './api'
import { mapApiUnidade } from '../mappers/unidadesMapper'
import type { ApiPagedResponse, ApiUnidadeResponse } from '../types/api'
import type { PayloadCriarUnidade } from '../types/actions'
import type { Unidade } from '../types/models'

export async function buscarUnidades(pagina: number = 0, tamanho: number = 100): Promise<Unidade[]> {
  const { data } = await clienteApi.get<ApiPagedResponse<ApiUnidadeResponse>>('/unidades-tramitadoras', {
    params: { page: pagina, size: tamanho },
  })
  return Array.isArray(data?.content) ? data.content.map(mapApiUnidade) : []
}

export async function criarUnidade(payload: PayloadCriarUnidade): Promise<Unidade> {
  const { data } = await clienteApi.post<ApiUnidadeResponse>('/unidades-tramitadoras', {
    sigla: payload.sigla.trim(),
    nome: payload.nome.trim(),
  })
  return mapApiUnidade(data)
}
