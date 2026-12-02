import type { ComputedRef, Ref, WritableComputedRef } from 'vue'

import { useAreaTrabalhoStore } from '../../stores/areaTrabalhoStore'
import type {
  PayloadConfirmacaoArquivamento,
  PayloadConfirmacaoAssinatura,
  PayloadConfirmacaoCancelamentoAssinatura,
  PayloadCriacaoDocumento,
  PayloadEdicaoDocumento,
  PayloadTramitacaoDocumento,
} from '../../types/actions'
import type { DocumentoAreaTrabalhoLinha, Unidade } from '../../types/models'

export interface PaginaAreaTrabalhoProps {
  unidadeId?: string | null;
  unidadeSigla: string;
  unidadeLabel?: string;
  unidades?: Unidade[];
}

export type CriacaoDocumentoPayload = PayloadCriacaoDocumento

export type EdicaoDocumentoPayload = PayloadEdicaoDocumento

export type TramitacaoDocumentoPayload = PayloadTramitacaoDocumento

export type ConfirmacaoAssinaturaPayload = PayloadConfirmacaoAssinatura
export type ConfirmacaoCancelamentoAssinaturaPayload = PayloadConfirmacaoCancelamentoAssinatura

export type ConfirmacaoArquivamentoPayload = PayloadConfirmacaoArquivamento

export interface UseCriacaoDocumentoOptions {
  props: PaginaAreaTrabalhoProps;
  contexto: ComputedRef<string>;
  linhas: ComputedRef<DocumentoAreaTrabalhoLinha[]>;
  modalNovoDocumento: WritableComputedRef<boolean>;
  documentosStore: ReturnType<typeof useAreaTrabalhoStore>;
}

export interface UseEdicaoDocumentoOptions {
  contexto: ComputedRef<string>;
  modalEditar: WritableComputedRef<boolean>;
  documentosStore: ReturnType<typeof useAreaTrabalhoStore>;
}

export interface UseTramitacaoDocumentoOptions {
  props: PaginaAreaTrabalhoProps;
  contexto: ComputedRef<string>;
  linhas: ComputedRef<DocumentoAreaTrabalhoLinha[]>;
  selecionados: WritableComputedRef<DocumentoAreaTrabalhoLinha[]>;
  modalTramitar: WritableComputedRef<boolean>;
  documentosStore: ReturnType<typeof useAreaTrabalhoStore>;
}

export interface UseAssinaturaDocumentoOptions {
  contexto: ComputedRef<string>;
  selecionados: WritableComputedRef<DocumentoAreaTrabalhoLinha[]>;
  modalAssinar: WritableComputedRef<boolean>;
  linhasAssinatura: ComputedRef<DocumentoAreaTrabalhoLinha[]>;
  documentosStore: ReturnType<typeof useAreaTrabalhoStore>;
  canAssinar: (row: DocumentoAreaTrabalhoLinha) => boolean;
  carregarDocumentos: () => Promise<void>;
}

export interface UseCancelamentoAssinaturaDocumentoOptions {
  contexto: ComputedRef<string>;
  selecionados: WritableComputedRef<DocumentoAreaTrabalhoLinha[]>;
  modalCancelarAssinatura: WritableComputedRef<boolean>;
  linhasCancelamentoAssinatura: ComputedRef<DocumentoAreaTrabalhoLinha[]>;
  documentosStore: ReturnType<typeof useAreaTrabalhoStore>;
  canCancelarAssinatura: (row: DocumentoAreaTrabalhoLinha) => boolean;
  carregarDocumentos: () => Promise<void>;
}

export interface UseArquivamentoDocumentoOptions {
  contexto: ComputedRef<string>;
  linhas: ComputedRef<DocumentoAreaTrabalhoLinha[]>;
  selecionados: WritableComputedRef<DocumentoAreaTrabalhoLinha[]>;
  modalArquivar: WritableComputedRef<boolean>;
  linhasArquivamento: ComputedRef<DocumentoAreaTrabalhoLinha[]>;
  documentosStore: ReturnType<typeof useAreaTrabalhoStore>;
  canArquivar: (row: DocumentoAreaTrabalhoLinha) => boolean;
}

export interface UseCriacaoDocumentoReturn {
  criandoDocumento: Ref<boolean>;
  criarNovoDocumento: (payload: CriacaoDocumentoPayload) => Promise<void>;
}

export interface UseEdicaoDocumentoReturn {
  editando: Ref<boolean>;
  abrirDocumento: (row: DocumentoAreaTrabalhoLinha) => Promise<void>;
  confirmarEdicao: (payload: EdicaoDocumentoPayload) => Promise<void>;
}

export interface UseTramitacaoDocumentoReturn {
  tramitando: Ref<boolean>;
  tramitarDocumento: (row: DocumentoAreaTrabalhoLinha) => void;
  confirmarTramitacao: (payload: TramitacaoDocumentoPayload) => Promise<void>;
  tramitarEmLote: () => void;
}

export interface UseAssinaturaDocumentoReturn {
  assinando: Ref<boolean>;
  assinaturaObservacao: Ref<string>;
  abrirModalAssinatura: (items: DocumentoAreaTrabalhoLinha[]) => void;
  confirmarAssinatura: (payload: ConfirmacaoAssinaturaPayload) => Promise<void>;
  assinarEmLote: () => void;
}

export interface UseCancelamentoAssinaturaDocumentoReturn {
  cancelandoAssinatura: Ref<boolean>;
  abrirModalCancelarAssinatura: (items: DocumentoAreaTrabalhoLinha[]) => void;
  confirmarCancelamentoAssinatura: (payload: ConfirmacaoCancelamentoAssinaturaPayload) => Promise<void>;
  cancelarAssinaturaEmLote: () => void;
}

export interface UseArquivamentoDocumentoReturn {
  arquivando: Ref<boolean>;
  abrirModalArquivamento: (items: DocumentoAreaTrabalhoLinha[]) => void;
  confirmarArquivamento: (payload: ConfirmacaoArquivamentoPayload) => Promise<void>;
  arquivarEmLote: () => void;
}
