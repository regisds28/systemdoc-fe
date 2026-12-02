import { ref } from 'vue'
import { useQuasar } from 'quasar'

import { getErrorMessage } from '../../services/api/error'
import {
  confirmarAssinaturaDeDocumentos,
  confirmarAssinaturaDoDocumento,
} from '../../services/assinaturasService'
import {
  criarNotificacao,
  mensagemDocumentoConcluido,
  mensagemDocumentosConcluidos,
  mensagemItensIgnorados,
  mensagensErro,
} from '../../utils/notificacoes'
import type {
  UseAssinaturaDocumentoOptions,
  UseAssinaturaDocumentoReturn,
} from './types'

export function useAssinaturaDocumento({
  contexto,
  selecionados,
  modalAssinar,
  linhasAssinatura,
  documentosStore,
  canAssinar,
  carregarDocumentos,
}: UseAssinaturaDocumentoOptions): UseAssinaturaDocumentoReturn {
  const $q = useQuasar()
  const assinando = ref(false)
  const assinaturaObservacao = ref('')

  function abrirModalAssinatura(items: Parameters<UseAssinaturaDocumentoReturn['abrirModalAssinatura']>[0]) {
    const linhasAssinaveis = items
      .filter((row) => !!row)
      .filter((row) => canAssinar(row))
      .filter((row, index, list) => list.findIndex((item) => item.documentoId === row.documentoId) === index)

    const itensIgnorados = items.filter((row) => !canAssinar(row))
    if (itensIgnorados.length > 0) {
      $q.notify(criarNotificacao(
        'warning',
        mensagemItensIgnorados(itensIgnorados.length, 'já estão assinados ou arquivados'),
      ))
    }

    documentosStore.setUi(contexto.value, { idsAssinando: linhasAssinaveis.map((row) => row.documentoId) })

    if (linhasAssinaveis.length === 0) {
      return
    }

    modalAssinar.value = true
  }

  async function handleAssinar(row: typeof linhasAssinatura.value[number]) {
    try {
      await confirmarAssinaturaDoDocumento(row.documentoId)
      $q.notify(criarNotificacao('positive', mensagemDocumentoConcluido('assinado', row.titulo)))
      return true
    } catch (error) {
      $q.notify(criarNotificacao(
        'negative',
        getErrorMessage(error, mensagensErro.assinarDocumento),
      ))
      return false
    }
  }

  async function confirmarAssinatura(payload: Parameters<UseAssinaturaDocumentoReturn['confirmarAssinatura']>[0]) {
    assinando.value = true
    assinaturaObservacao.value = payload.observacao || ''

    try {
      if (linhasAssinatura.value.length > 1) {
        await confirmarAssinaturaDeDocumentos(linhasAssinatura.value.map((row) => row.documentoId))
        await carregarDocumentos()
        selecionados.value = []
        $q.notify(criarNotificacao(
          'positive',
          mensagemDocumentosConcluidos(linhasAssinatura.value.length, 'assinados'),
        ))
        modalAssinar.value = false
        documentosStore.setUi(contexto.value, { idsAssinando: [] })
        assinaturaObservacao.value = ''
        return
      }

      const [firstRow] = linhasAssinatura.value
      if (!firstRow) {
        modalAssinar.value = false
        documentosStore.setUi(contexto.value, { idsAssinando: [] })
        assinaturaObservacao.value = ''
        return
      }

      const signed = await handleAssinar(firstRow)
      if (signed) {
        await carregarDocumentos()
        selecionados.value = []
        modalAssinar.value = false
        documentosStore.setUi(contexto.value, { idsAssinando: [] })
        assinaturaObservacao.value = ''
      }
    } catch (error) {
      $q.notify(criarNotificacao(
        'negative',
        getErrorMessage(error, mensagensErro.assinarDocumento),
      ))
    } finally {
      assinando.value = false
    }
  }

  function assinarEmLote() {
    abrirModalAssinatura(selecionados.value)
  }

  return {
    assinando,
    assinaturaObservacao,
    abrirModalAssinatura,
    confirmarAssinatura,
    assinarEmLote,
  }
}
