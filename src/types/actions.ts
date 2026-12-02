import type { VisaoNavegacao } from './navigation'

export interface PayloadCriarUnidade {
  sigla: string;
  nome: string;
}

export interface PayloadCriacaoDocumento {
  protocolo: string;
  titulo: string;
  tipo: string;
  conteudo: string;
}

export interface PayloadEdicaoDocumento {
  documentoId: string;
  titulo: string;
  tipo: string;
  conteudo: string;
}

export interface PayloadTramitacaoDocumento {
  documentoId: string;
  unidadeDestinoId: string;
  despacho?: string;
}

export interface PayloadRecusaDocumento {
  tramitacaoId: string;
  documentoId: string;
  motivo: string;
}

export interface PayloadDocumentoRecebido {
  documentoId: string;
  unidadeId: string | null;
  unidadeLabel: string;
}

export interface PayloadConfirmacaoAssinatura {
  observacao: string;
}

export interface PayloadConfirmacaoCancelamentoAssinatura {
  observacao: string;
}

export interface PayloadConfirmacaoArquivamento {
  observacao: string;
}

export interface PayloadSelecaoUnidade {
  unidadeId: string | null;
  unidadeSigla: string;
}

export interface PayloadSelecaoContexto extends PayloadSelecaoUnidade {
  visao?: VisaoNavegacao;
  resetUnidade?: boolean;
}
