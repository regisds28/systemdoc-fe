import { ref } from 'vue'
import { useQuasar } from 'quasar'

import { getErrorMessage } from '../../services/api/error'
import { registrarTramitacaoProcesso } from '../../services/tramitacoesService'
import {
  criarNotificacao,
  mensagensErro,
  mensagensSucesso,
} from '../../utils/notificacoes'
import type {
  UseTramitacaoDocumentoOptions,
  UseTramitacaoDocumentoReturn,
} from './types'

export function useTramitacaoDocumento({
  props,
  contexto,
  linhas,
  selecionados,
  modalTramitar,
  documentosStore,
}: UseTramitacaoDocumentoOptions): UseTramitacaoDocumentoReturn {
  const $q = useQuasar()
  const tramitando = ref(false)

  function tramitarDocumento(row: typeof linhas.value[number]) {
    documentosStore.setUi(contexto.value, {
      idDocumentoTramitar: row.documentoId,
      modalTramitar: true,
    })
  }

  async function confirmarTramitacao(payload: Parameters<UseTramitacaoDocumentoReturn['confirmarTramitacao']>[0]) {
    tramitando.value = true

    try {
      await registrarTramitacaoProcesso({
        documentoId: payload.documentoId,
        unidadeOrigemId: props.unidadeId || '',
        unidadeDestinoId: payload.unidadeDestinoId,
        despachante: props.unidadeSigla || 'Frontend systemDOC',
        despacho: payload.despacho || '',
      })

      documentosStore.setLinhas(
        contexto.value,
        linhas.value.filter((row) => row.documentoId !== payload.documentoId),
      )
      selecionados.value = selecionados.value.filter((row) => row.documentoId !== payload.documentoId)

      modalTramitar.value = false
      documentosStore.setUi(contexto.value, { idDocumentoTramitar: null })
      $q.notify(criarNotificacao('positive', mensagensSucesso.documentoTramitado))
    } catch (error) {
      $q.notify(criarNotificacao(
        'negative',
        getErrorMessage(error, mensagensErro.tramitarDocumento),
      ))
    } finally {
      tramitando.value = false
    }
  }

  function tramitarEmLote() {
    if (selecionados.value.length !== 1) {
      $q.notify(criarNotificacao('warning', 'Selecione exatamente um documento para tramitar.'))
      return
    }

    tramitarDocumento(selecionados.value[0])
  }

  return {
    tramitando,
    tramitarDocumento,
    confirmarTramitacao,
    tramitarEmLote,
  }
}
