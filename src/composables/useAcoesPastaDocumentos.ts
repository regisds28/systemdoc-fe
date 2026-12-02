import { ref, type ComputedRef, type Ref } from 'vue'
import { useQuasar } from 'quasar'

import { getErrorMessage } from '../services/api/error'
import { receberDocumento, recusarDocumento } from '../services/documentosService'
import { usePastaDocumentosStore } from '../stores/pastaDocumentosStore'
import {
  criarNotificacao,
  mensagemDocumentoConcluido,
  mensagensErro,
} from '../utils/notificacoes'
import type {
  PayloadDocumentoRecebido,
  PayloadRecusaDocumento,
} from '../types/actions'
import type { DocumentoAReceber, DocumentoPastaLinha, Unidade } from '../types/models'
import type { PastaTipo } from '../types/navigation'

interface PastaProps {
  title: string;
  unidadeLabel?: string;
  unidades?: Unidade[];
  unidadeId?: string | null;
  tipoPasta?: PastaTipo;
  recebido?: boolean;
  rows?: DocumentoPastaLinha[];
}

interface UseAcoesPastaDocumentosOptions {
  props: PastaProps;
  contexto: ComputedRef<string>;
  documentosStore: ReturnType<typeof usePastaDocumentosStore>;
  emit: (event: 'documento-recebido', payload: PayloadDocumentoRecebido) => void;
}

interface UseAcoesPastaDocumentosReturn {
  idRecebendo: Ref<string | null>;
  idRecusando: Ref<string | null>;
  modalRecusar: Ref<boolean>;
  documentoRecusa: Ref<DocumentoAReceber | null>;
  carregarDocumentos: () => Promise<void>;
  receberDocumentoSelecionado: (row: DocumentoAReceber) => Promise<void>;
  abrirRecusa: (row: DocumentoAReceber) => void;
  confirmarRecusa: (payload: PayloadRecusaDocumento) => Promise<void>;
}

export function useAcoesPastaDocumentos({
  props,
  contexto,
  documentosStore,
  emit,
}: UseAcoesPastaDocumentosOptions): UseAcoesPastaDocumentosReturn {
  const $q = useQuasar()

  const idRecebendo = ref<string | null>(null)
  const idRecusando = ref<string | null>(null)
  const modalRecusar = ref(false)
  const documentoRecusa = ref<DocumentoAReceber | null>(null)

  async function carregarDocumentos() {
    if (!props.unidadeId) {
      documentosStore.setLinhas(contexto.value, [])
      return
    }

    try {
      await documentosStore.carregarDocumentos({
        contexto: contexto.value,
        unidadeId: props.unidadeId,
        tipoPasta: props.tipoPasta,
        recebido: props.recebido,
      })
    } catch (error) {
      documentosStore.setLinhas(contexto.value, [])
      $q.notify(criarNotificacao(
        'negative',
        getErrorMessage(error, mensagensErro.carregarDocumentos),
      ))
    }
  }

  async function receberDocumentoSelecionado(row: DocumentoAReceber) {
    idRecebendo.value = row.documentoId
    try {
      await receberDocumento(row.tramitacaoId)
      documentosStore.removerLinhaPorDocumentoId(contexto.value, row.documentoId)
      $q.notify(criarNotificacao('positive', mensagemDocumentoConcluido('recebido', row.titulo)))
      emit('documento-recebido', {
        documentoId: row.documentoId,
        unidadeId: props.unidadeId || null,
        unidadeLabel: props.unidadeLabel || '',
      })
    } catch (error) {
      $q.notify(criarNotificacao(
        'negative',
        getErrorMessage(error, mensagensErro.receberDocumento),
      ))
    } finally {
      idRecebendo.value = null
    }
  }

  function abrirRecusa(row: DocumentoAReceber) {
    documentoRecusa.value = row
    modalRecusar.value = true
  }

  async function confirmarRecusa(payload: PayloadRecusaDocumento) {
    idRecusando.value = payload.documentoId
    try {
      await recusarDocumento(payload.tramitacaoId, {
        motivo: payload.motivo,
      })
      documentosStore.removerLinhaPorDocumentoId(contexto.value, payload.documentoId)
      modalRecusar.value = false
      $q.notify(criarNotificacao(
        'positive',
        mensagemDocumentoConcluido('recusado', documentoRecusa.value?.titulo),
      ))
    } catch (error) {
      $q.notify(criarNotificacao(
        'negative',
        getErrorMessage(error, mensagensErro.recusarDocumento),
      ))
    } finally {
      idRecusando.value = null
    }
  }

  return {
    idRecebendo,
    idRecusando,
    modalRecusar,
    documentoRecusa,
    carregarDocumentos,
    receberDocumentoSelecionado,
    abrirRecusa,
    confirmarRecusa,
  }
}
