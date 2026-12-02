import type { ApiUnidadeResponse } from '../types/api'
import type { Unidade } from '../types/models'

export function mapApiUnidade(api: ApiUnidadeResponse): Unidade {
  return {
    id: api.id,
    sigla: api.sigla,
    nome: api.nome,
    ativa: api.ativa,
    criadaEm: api.criadaEm,
  }
}
