import type {
  PayloadConfirmacaoArquivamento,
  PayloadConfirmacaoAssinatura,
  PayloadConfirmacaoCancelamentoAssinatura,
  PayloadCriacaoDocumento,
  PayloadCriarUnidade,
  PayloadEdicaoDocumento,
  PayloadRecusaDocumento,
  PayloadTramitacaoDocumento,
} from './actions'
import type {
  DocumentoAReceber,
  DocumentoAreaTrabalhoLinha,
  DocumentoDetalhe,
  DocumentoLinhaBase,
  Unidade,
} from './models'
import type { VisaoNavegacao } from './navigation'
import type { BreadcrumbItem, SelectOption } from './ui'

export type DocumentoResumoModal = Pick<
  DocumentoLinhaBase,
  'documentoId' | 'protocolo' | 'titulo' | 'tipo'
>

export type DocumentoEdicaoModal = Pick<
  DocumentoDetalhe,
  'documentoId' | 'protocolo' | 'tipo' | 'titulo' | 'conteudo'
>

export type DocumentoRecusaModal = Pick<
  DocumentoAReceber,
  'documentoId' | 'tramitacaoId' | 'protocolo' | 'titulo' | 'tipo'
>

export interface ModalNovoDocumentoProps {
  modelValue: boolean;
  unidadeLabel?: string;
  tipoDocOptions?: SelectOption[];
  loading?: boolean;
}

export interface ModalEdicaoDocumentoProps {
  modelValue: boolean;
  document?: DocumentoEdicaoModal | null;
  loading?: boolean;
}

export interface ModalTramitacaoProps {
  modelValue: boolean;
  document?: DocumentoResumoModal | null;
  origemLabel?: string;
  unidadesOptions?: SelectOption[];
  loading?: boolean;
}

export interface ModalRecusaDocumentoProps {
  modelValue: boolean;
  document?: DocumentoRecusaModal | null;
  loading?: boolean;
}

export interface ModalAssinaturaProps {
  modelValue: boolean;
  documents?: DocumentoAreaTrabalhoLinha[];
  loading?: boolean;
}

export interface ModalCancelarAssinaturaProps {
  modelValue: boolean;
  documents?: DocumentoAreaTrabalhoLinha[];
  loading?: boolean;
}

export interface ModalArquivamentoProps {
  modelValue: boolean;
  documents?: DocumentoAreaTrabalhoLinha[];
  loading?: boolean;
}

export interface ModalCadastroUnidadeProps {
  modelValue: boolean;
  loading?: boolean;
}

export interface BarraContextoProps {
  dark?: boolean;
  breadcrumbs?: BreadcrumbItem[];
}

export interface ComponenteCabecalhoProps {
  barraLateralAberta?: boolean;
  dark?: boolean;
}

export interface ComponenteBarraLateralProps {
  aberta?: boolean;
  dark?: boolean;
  unidades?: Unidade[];
  idUnidadeSelecionada?: string | null;
  visaoAtual?: VisaoNavegacao | '';
}

export type ModalNovoDocumentoConfirmEvent = PayloadCriacaoDocumento
export type ModalEdicaoDocumentoConfirmEvent = PayloadEdicaoDocumento
export type ModalTramitacaoConfirmEvent = PayloadTramitacaoDocumento
export type ModalRecusaDocumentoConfirmEvent = PayloadRecusaDocumento
export type ModalAssinaturaConfirmEvent = PayloadConfirmacaoAssinatura
export type ModalCancelarAssinaturaConfirmEvent = PayloadConfirmacaoCancelamentoAssinatura
export type ModalArquivamentoConfirmEvent = PayloadConfirmacaoArquivamento
export type ModalCadastroUnidadeConfirmEvent = PayloadCriarUnidade
