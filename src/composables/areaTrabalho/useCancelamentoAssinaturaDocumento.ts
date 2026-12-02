import { ref } from 'vue'
import { useQuasar } from 'quasar'

import { getErrorMessage } from '../../services/api/error'
import {
  cancelarAssinaturaDeDocumentos,
  cancelarAssinaturaDoDocumento,
} from '../../services/assinaturasService'
import {
  criarNotificacao,
  mensagemAssinaturaCancelada,
  mensagemAssinaturasCanceladas,
  mensagemItensIgnorados,
  mensagensErro,
} from '../../utils/notificacoes'
import type {
  UseCancelamentoAssinaturaDocumentoOptions,
  UseCancelamentoAssinaturaDocumentoReturn,
} from './types'

export function useCancelamentoAssinaturaDocumento({
  contexto,
  selecionados,
  modalCancelarAssinatura,
  linhasCancelamentoAssinatura,
  documentosStore,
  canCancelarAssinatura,
  carregarDocumentos,
}: UseCancelamentoAssinaturaDocumentoOptions): UseCancelamentoAssinaturaDocumentoReturn {
  const $q = useQuasar()
  const cancelandoAssinatura = ref(false)

  function abrirModalCancelarAssinatura(
    items: Parameters<UseCancelamentoAssinaturaDocumentoReturn['abrirModalCancelarAssinatura']>[0],
  ) {
    const linhasCancelaveis = items
      .filter((row) => !!row)
      .filter((row) => canCancelarAssinatura(row))
      .filter((row, index, list) => list.findIndex((item) => item.documentoId === row.documentoId) === index)

    const itensIgnorados = items.filter((row) => !canCancelarAssinatura(row))
    if (itensIgnorados.length > 0) {
      $q.notify(criarNotificacao(
        'warning',
        mensagemItensIgnorados(itensIgnorados.length, 'não estão assinados ou já foram arquivados'),
      ))
    }

    documentosStore.setUi(contexto.value, {
      idsCancelandoAssinatura: linhasCancelaveis.map((row) => row.documentoId),
    })

    if (linhasCancelaveis.length === 0) {
      return
    }

    modalCancelarAssinatura.value = true
  }

  async function handleCancelarAssinatura(row: typeof linhasCancelamentoAssinatura.value[number]) {
    try {
      await cancelarAssinaturaDoDocumento(row.documentoId)
      $q.notify(criarNotificacao('positive', mensagemAssinaturaCancelada(row.titulo)))
      return true
    } catch (error) {
      $q.notify(criarNotificacao(
        'negative',
        getErrorMessage(error, mensagensErro.cancelarAssinaturaDocumento),
      ))
      return false
    }
  }

  async function confirmarCancelamentoAssinatura(
    _payload: Parameters<UseCancelamentoAssinaturaDocumentoReturn['confirmarCancelamentoAssinatura']>[0],
  ) {
    cancelandoAssinatura.value = true

    try {
      if (linhasCancelamentoAssinatura.value.length > 1) {
        await cancelarAssinaturaDeDocumentos(linhasCancelamentoAssinatura.value.map((row) => row.documentoId))
        await carregarDocumentos()
        selecionados.value = []
        $q.notify(criarNotificacao(
          'positive',
          mensagemAssinaturasCanceladas(linhasCancelamentoAssinatura.value.length),
        ))
        modalCancelarAssinatura.value = false
        documentosStore.setUi(contexto.value, { idsCancelandoAssinatura: [] })
        return
      }

      const [firstRow] = linhasCancelamentoAssinatura.value
      if (!firstRow) {
        modalCancelarAssinatura.value = false
        documentosStore.setUi(contexto.value, { idsCancelandoAssinatura: [] })
        return
      }

      const cancelado = await handleCancelarAssinatura(firstRow)
      if (cancelado) {
        await carregarDocumentos()
        selecionados.value = []
        modalCancelarAssinatura.value = false
        documentosStore.setUi(contexto.value, { idsCancelandoAssinatura: [] })
      }
    } catch (error) {
      $q.notify(criarNotificacao(
        'negative',
        getErrorMessage(error, mensagensErro.cancelarAssinaturaDocumento),
      ))
    } finally {
      cancelandoAssinatura.value = false
    }
  }

  function cancelarAssinaturaEmLote() {
    abrirModalCancelarAssinatura(selecionados.value)
  }

  return {
    cancelandoAssinatura,
    abrirModalCancelarAssinatura,
    confirmarCancelamentoAssinatura,
    cancelarAssinaturaEmLote,
  }
}
