import { ref } from 'vue'
import { useQuasar } from 'quasar'

import { getErrorMessage } from '../../services/api/error'
import { buscarDocumentoDetalhe, editarDocumento } from '../../services/documentosService'
import {
  criarNotificacao,
  mensagensErro,
  mensagensSucesso,
} from '../../utils/notificacoes'
import type {
  UseEdicaoDocumentoOptions,
  UseEdicaoDocumentoReturn,
} from './types'

export function useEdicaoDocumento({
  contexto,
  modalEditar,
  documentosStore,
}: UseEdicaoDocumentoOptions): UseEdicaoDocumentoReturn {
  const $q = useQuasar()
  const editando = ref(false)

  async function abrirDocumento(row: Parameters<UseEdicaoDocumentoReturn['abrirDocumento']>[0]) {
    editando.value = true

    try {
      const documentoDetalhado = await buscarDocumentoDetalhe(row.documentoId)

      documentosStore.atualizarLinhaPorDocumentoId(contexto.value, row.documentoId, documentoDetalhado)
      documentosStore.setUi(contexto.value, {
        idDocumentoEditando: row.documentoId,
        modalEditar: true,
      })
    } catch (error) {
      $q.notify(criarNotificacao(
        'negative',
        getErrorMessage(error, mensagensErro.carregarDetalhesDocumento),
      ))
    } finally {
      editando.value = false
    }
  }

  async function confirmarEdicao(payload: Parameters<UseEdicaoDocumentoReturn['confirmarEdicao']>[0]) {
    editando.value = true

    try {
      const updated = await editarDocumento(payload.documentoId, {
        titulo: payload.titulo,
        tipo: payload.tipo,
        conteudo: payload.conteudo,
      })

      documentosStore.atualizarLinhaPorDocumentoId(contexto.value, payload.documentoId, updated)
      modalEditar.value = false
      documentosStore.setUi(contexto.value, { idDocumentoEditando: null })

      $q.notify(criarNotificacao('positive', mensagensSucesso.documentoAtualizado))
    } catch (error) {
      $q.notify(criarNotificacao(
        'negative',
        getErrorMessage(error, mensagensErro.atualizarDocumento),
      ))
    } finally {
      editando.value = false
    }
  }

  return {
    editando,
    abrirDocumento,
    confirmarEdicao,
  }
}
