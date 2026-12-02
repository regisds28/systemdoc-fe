import type { ComputedRef, Ref, WritableComputedRef } from 'vue'
import { useQuasar } from 'quasar'

import { getErrorMessage } from '../services/api/error'
import { useArquivamentoDocumento } from './areaTrabalho/useArquivamentoDocumento'
import { useAssinaturaDocumento } from './areaTrabalho/useAssinaturaDocumento'
import { useCancelamentoAssinaturaDocumento } from './areaTrabalho/useCancelamentoAssinaturaDocumento'
import { useCriacaoDocumento } from './areaTrabalho/useCriacaoDocumento'
import { useEdicaoDocumento } from './areaTrabalho/useEdicaoDocumento'
import { useTramitacaoDocumento } from './areaTrabalho/useTramitacaoDocumento'
import { useAreaTrabalhoStore } from '../stores/areaTrabalhoStore'
import type { DocumentoAreaTrabalhoLinha } from '../types/models'
import {
  criarNotificacao,
  mensagensErro,
} from '../utils/notificacoes'
import type {
  ConfirmacaoArquivamentoPayload,
  ConfirmacaoAssinaturaPayload,
  ConfirmacaoCancelamentoAssinaturaPayload,
  CriacaoDocumentoPayload,
  EdicaoDocumentoPayload,
  PaginaAreaTrabalhoProps,
  TramitacaoDocumentoPayload,
  UseArquivamentoDocumentoReturn,
  UseAssinaturaDocumentoReturn,
  UseCancelamentoAssinaturaDocumentoReturn,
  UseCriacaoDocumentoReturn,
  UseEdicaoDocumentoReturn,
  UseTramitacaoDocumentoReturn,
} from './areaTrabalho/types'

interface UseAcoesAreaTrabalhoOptions {
  props: PaginaAreaTrabalhoProps;
  contexto: ComputedRef<string>;
  linhas: ComputedRef<DocumentoAreaTrabalhoLinha[]>;
  selecionados: WritableComputedRef<DocumentoAreaTrabalhoLinha[]>;
  modalNovoDocumento: WritableComputedRef<boolean>;
  modalTramitar: WritableComputedRef<boolean>;
  modalAssinar: WritableComputedRef<boolean>;
  modalCancelarAssinatura: WritableComputedRef<boolean>;
  modalArquivar: WritableComputedRef<boolean>;
  modalEditar: WritableComputedRef<boolean>;
  linhasAssinatura: ComputedRef<DocumentoAreaTrabalhoLinha[]>;
  linhasCancelamentoAssinatura: ComputedRef<DocumentoAreaTrabalhoLinha[]>;
  linhasArquivamento: ComputedRef<DocumentoAreaTrabalhoLinha[]>;
  documentosStore: ReturnType<typeof useAreaTrabalhoStore>;
  canAssinar: (row: DocumentoAreaTrabalhoLinha) => boolean;
  canCancelarAssinatura: (row: DocumentoAreaTrabalhoLinha) => boolean;
  canArquivar: (row: DocumentoAreaTrabalhoLinha) => boolean;
}

interface UseAcoesAreaTrabalhoReturn {
  criandoDocumento: Ref<boolean>;
  tramitando: Ref<boolean>;
  assinando: Ref<boolean>;
  cancelandoAssinatura: Ref<boolean>;
  arquivando: Ref<boolean>;
  editando: Ref<boolean>;
  assinaturaObservacao: Ref<string>;
  carregarDocumentos: () => Promise<void>;
  criarNovoDocumento: (payload: CriacaoDocumentoPayload) => Promise<void>;
  abrirDocumento: (row: DocumentoAreaTrabalhoLinha) => Promise<void>;
  confirmarEdicao: (payload: EdicaoDocumentoPayload) => Promise<void>;
  tramitarDocumento: (row: DocumentoAreaTrabalhoLinha) => void;
  abrirModalAssinatura: (items: DocumentoAreaTrabalhoLinha[]) => void;
  abrirModalCancelarAssinatura: (items: DocumentoAreaTrabalhoLinha[]) => void;
  abrirModalArquivamento: (items: DocumentoAreaTrabalhoLinha[]) => void;
  confirmarTramitacao: (payload: TramitacaoDocumentoPayload) => Promise<void>;
  confirmarAssinatura: (payload: ConfirmacaoAssinaturaPayload) => Promise<void>;
  confirmarCancelamentoAssinatura: (payload: ConfirmacaoCancelamentoAssinaturaPayload) => Promise<void>;
  tramitarEmLote: () => void;
  assinarEmLote: () => void;
  cancelarAssinaturaEmLote: () => void;
  arquivarEmLote: () => void;
  confirmarArquivamento: (payload: ConfirmacaoArquivamentoPayload) => Promise<void>;
}

export function useAcoesAreaTrabalho({
  props,
  contexto,
  linhas,
  selecionados,
  modalNovoDocumento,
  modalTramitar,
  modalAssinar,
  modalCancelarAssinatura,
  modalArquivar,
  modalEditar,
  linhasAssinatura,
  linhasCancelamentoAssinatura,
  linhasArquivamento,
  documentosStore,
  canAssinar,
  canCancelarAssinatura,
  canArquivar,
}: UseAcoesAreaTrabalhoOptions): UseAcoesAreaTrabalhoReturn {
  const $q = useQuasar()

  async function carregarDocumentos() {
    if (!props.unidadeId) {
      documentosStore.setLinhas(contexto.value, [])
      return
    }

    try {
      await documentosStore.carregarDocumentos({
        contexto: contexto.value,
        unidadeId: props.unidadeId,
      })
    } catch (error) {
      documentosStore.setLinhas(contexto.value, [])
      $q.notify(criarNotificacao(
        'negative',
        getErrorMessage(error, mensagensErro.carregarDocumentos),
      ))
    }
  }

  const { criandoDocumento, criarNovoDocumento }: UseCriacaoDocumentoReturn = useCriacaoDocumento({
    props,
    contexto,
    linhas,
    modalNovoDocumento,
    documentosStore,
  })

  const { editando, abrirDocumento, confirmarEdicao }: UseEdicaoDocumentoReturn = useEdicaoDocumento({
    contexto,
    modalEditar,
    documentosStore,
  })

  const {
    tramitando,
    tramitarDocumento,
    confirmarTramitacao,
    tramitarEmLote,
  }: UseTramitacaoDocumentoReturn = useTramitacaoDocumento({
    props,
    contexto,
    linhas,
    selecionados,
    modalTramitar,
    documentosStore,
  })

  const {
    assinando,
    assinaturaObservacao,
    abrirModalAssinatura,
    confirmarAssinatura,
    assinarEmLote,
  }: UseAssinaturaDocumentoReturn = useAssinaturaDocumento({
    contexto,
    selecionados,
    modalAssinar,
    linhasAssinatura,
    documentosStore,
    canAssinar,
    carregarDocumentos,
  })

  const {
    cancelandoAssinatura,
    abrirModalCancelarAssinatura,
    confirmarCancelamentoAssinatura,
    cancelarAssinaturaEmLote,
  }: UseCancelamentoAssinaturaDocumentoReturn = useCancelamentoAssinaturaDocumento({
    contexto,
    selecionados,
    modalCancelarAssinatura,
    linhasCancelamentoAssinatura,
    documentosStore,
    canCancelarAssinatura,
    carregarDocumentos,
  })

  const {
    arquivando,
    abrirModalArquivamento,
    confirmarArquivamento,
    arquivarEmLote,
  }: UseArquivamentoDocumentoReturn = useArquivamentoDocumento({
    contexto,
    linhas,
    selecionados,
    modalArquivar,
    linhasArquivamento,
    documentosStore,
    canArquivar,
  })

  return {
    criandoDocumento,
    tramitando,
    assinando,
    cancelandoAssinatura,
    arquivando,
    editando,
    assinaturaObservacao,
    carregarDocumentos,
    criarNovoDocumento,
    abrirDocumento,
    confirmarEdicao,
    tramitarDocumento,
    abrirModalAssinatura,
    abrirModalCancelarAssinatura,
    abrirModalArquivamento,
    confirmarTramitacao,
    confirmarAssinatura,
    confirmarCancelamentoAssinatura,
    tramitarEmLote,
    assinarEmLote,
    cancelarAssinaturaEmLote,
    arquivarEmLote,
    confirmarArquivamento,
  }
}
