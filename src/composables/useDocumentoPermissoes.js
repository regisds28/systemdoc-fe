import {
  isDocumentoAssinado,
  podeArquivarDocumento,
  podeAssinarDocumento,
  podeCancelarAssinaturaDocumento,
  podeEditarDocumento,
  podeTramitarDocumento,
} from '../utils/documentos'

export function useDocumentoPermissoes() {
  function canEditar(row) {
    return podeEditarDocumento(row)
  }

  function canAssinar(row) {
    return podeAssinarDocumento(row)
  }

  function canCancelarAssinatura(row) {
    return podeCancelarAssinaturaDocumento(row)
  }

  function canTramitar(row) {
    return podeTramitarDocumento(row)
  }

  function canArquivar(row) {
    return podeArquivarDocumento(row)
  }

  function getEditarTooltip(row) {
    if (!row?.documentoId) {
      return 'Documento pendente de recebimento'
    }

    if (row?.status === 'ARQUIVADO') {
      return 'Documento arquivado'
    }

    if (isDocumentoAssinado(row)) {
      return 'Documento assinado'
    }

    return 'Editar'
  }

  function getAssinarTooltip(row) {
    if (!row?.documentoId) {
      return 'Documento pendente de recebimento'
    }

    if (row?.status === 'ARQUIVADO') {
      return 'Documento arquivado'
    }

    if (isDocumentoAssinado(row)) {
      return 'Cancelar Assinatura'
    }

    if (canAssinar(row)) {
      return 'Assinar documento'
    }

    return 'Disponivel apenas para documentos ativos'
  }

  function getAssinarColor(row) {
    return canCancelarAssinatura(row) ? 'negative' : 'secondary'
  }

  function getArquivarTooltip(row) {
    if (!row?.documentoId) {
      return 'Documento pendente de recebimento'
    }

    if (row?.status === 'ARQUIVADO') {
      return 'Documento arquivado'
    }

    return 'Arquivar'
  }

  return {
    canEditar,
    canAssinar,
    canCancelarAssinatura,
    canTramitar,
    canArquivar,
    getEditarTooltip,
    getAssinarTooltip,
    getAssinarColor,
    getArquivarTooltip,
  }
}
