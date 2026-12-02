import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute } from 'vue-router'

import { getErrorMessage } from '../../services/api/error'
import { criarDocumento } from '../../services/documentosService'
import {
  criarNotificacao,
  mensagensErro,
  mensagensSucesso,
} from '../../utils/notificacoes'
import type {
  UseCriacaoDocumentoOptions,
  UseCriacaoDocumentoReturn,
} from './types'

export function useCriacaoDocumento({
  props,
  contexto,
  linhas,
  modalNovoDocumento,
  documentosStore,
}: UseCriacaoDocumentoOptions): UseCriacaoDocumentoReturn {
  const $q = useQuasar()
  const route = useRoute()
  const criandoDocumento = ref(false)

  async function criarNovoDocumento(payload: Parameters<UseCriacaoDocumentoReturn['criarNovoDocumento']>[0]) {
    criandoDocumento.value = true

    try {
      const activeUnidadeId = props.unidadeId || (
        typeof route.params.unidadeId === 'string' ? route.params.unidadeId : ''
      )

      const novo = await criarDocumento({
        unidadeAtualId: activeUnidadeId,
        protocolo: payload.protocolo,
        tipo: payload.tipo,
        titulo: payload.titulo.trim(),
        conteudo: payload.conteudo.trim(),
      })

      documentosStore.setLinhas(contexto.value, [novo, ...linhas.value])
      modalNovoDocumento.value = false

      $q.notify(criarNotificacao('positive', mensagensSucesso.documentoCriado))
    } catch (error) {
      $q.notify(criarNotificacao(
        'negative',
        getErrorMessage(error, mensagensErro.criarDocumento),
      ))
    } finally {
      criandoDocumento.value = false
    }
  }

  return {
    criandoDocumento,
    criarNovoDocumento,
  }
}
