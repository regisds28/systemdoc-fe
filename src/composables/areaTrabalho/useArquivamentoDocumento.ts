import { ref } from 'vue'
import { useQuasar } from 'quasar'

import { getErrorMessage } from '../../services/api/error'
import { arquivarDocumento } from '../../services/documentosService'
import {
  criarNotificacao,
  mensagemDocumentoConcluido,
  mensagemDocumentosConcluidos,
  mensagemItensIgnorados,
} from '../../utils/notificacoes'
import type {
  UseArquivamentoDocumentoOptions,
  UseArquivamentoDocumentoReturn,
} from './types'

export function useArquivamentoDocumento({
  contexto,
  linhas,
  selecionados,
  modalArquivar,
  linhasArquivamento,
  documentosStore,
  canArquivar,
}: UseArquivamentoDocumentoOptions): UseArquivamentoDocumentoReturn {
  const $q = useQuasar()
  const arquivando = ref(false)

  function abrirModalArquivamento(items: Parameters<UseArquivamentoDocumentoReturn['abrirModalArquivamento']>[0]) {
    const arquivaveis = items
      .filter((row) => !!row)
      .filter((row) => canArquivar(row))
      .filter((row, index, list) => list.findIndex((item) => item.documentoId === row.documentoId) === index)

    const ignorados = items.filter((row) => !canArquivar(row))
    if (ignorados.length > 0) {
      $q.notify(criarNotificacao(
        'warning',
        mensagemItensIgnorados(ignorados.length, 'já estão arquivados'),
      ))
    }

    documentosStore.setUi(contexto.value, { idsArquivando: arquivaveis.map((row) => row.documentoId) })

    if (arquivaveis.length === 0) {
      return
    }

    modalArquivar.value = true
  }

  async function confirmarArquivamento(_payload: Parameters<UseArquivamentoDocumentoReturn['confirmarArquivamento']>[0]) {
    arquivando.value = true

    try {
      const idsArquivados: string[] = []

      for (const row of linhasArquivamento.value) {
        try {
          await arquivarDocumento(row.documentoId)
          idsArquivados.push(row.documentoId)
        } catch (error) {
          $q.notify(criarNotificacao(
            'negative',
            getErrorMessage(error, `Não foi possível arquivar o documento "${row.titulo}".`),
          ))
        }
      }

      if (idsArquivados.length > 0) {
        documentosStore.setLinhas(
          contexto.value,
          linhas.value.map((row) => (
            idsArquivados.includes(row.documentoId)
              ? { ...row, status: 'ARQUIVADO' }
              : row
          )),
        )

        selecionados.value = selecionados.value.filter((row) => !idsArquivados.includes(row.documentoId))

        const mensagem = idsArquivados.length > 1
          ? mensagemDocumentosConcluidos(idsArquivados.length, 'arquivados')
          : mensagemDocumentoConcluido(
            'arquivado',
            linhasArquivamento.value.find((row) => row.documentoId === idsArquivados[0])?.titulo,
          )
        $q.notify(criarNotificacao('positive', mensagem))
      }

      if (idsArquivados.length === linhasArquivamento.value.length) {
        modalArquivar.value = false
        documentosStore.setUi(contexto.value, { idsArquivando: [] })
      } else {
        documentosStore.setUi(contexto.value, {
          idsArquivando: linhasArquivamento.value
            .filter((row) => !idsArquivados.includes(row.documentoId))
            .map((row) => row.documentoId),
        })
      }
    } finally {
      arquivando.value = false
    }
  }

  function arquivarEmLote() {
    abrirModalArquivamento(selecionados.value)
  }

  return {
    arquivando,
    abrirModalArquivamento,
    confirmarArquivamento,
    arquivarEmLote,
  }
}
