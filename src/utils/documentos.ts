const DOCUMENTO_STATUS = {
  ATIVO: 'ATIVO',
  ASSINADO: 'ASSINADO',
  ARQUIVADO: 'ARQUIVADO',
  ENVIADO: 'ENVIADO',
  PENDENTE_RECEBIMENTO: 'PENDENTE_RECEBIMENTO',
  RECEBIDA: 'RECEBIDA',
  RECUSADA: 'RECUSADA',
} as const

type DocumentoStatus = (typeof DOCUMENTO_STATUS)[keyof typeof DOCUMENTO_STATUS]

type DocumentoLike = {
  documentoId?: string | number | null
  tipo?: string | null
  status?: string | null
}

function normalizarTexto(valor: unknown): string {
  return typeof valor === 'string' ? valor.trim() : ''
}

export function normalizarStatusDocumento(status: unknown): DocumentoStatus | null {
  const valor = normalizarTexto(status).toUpperCase()

  if (Object.values(DOCUMENTO_STATUS).includes(valor as DocumentoStatus)) {
    return valor as DocumentoStatus
  }

  return null
}

export function isProcessoDocumento(documento: DocumentoLike | null | undefined): boolean {
  return normalizarTexto(documento?.tipo).toUpperCase() === 'PROCESSO'
}

export function isMinutaDocumento(documento: DocumentoLike | null | undefined): boolean {
  return normalizarStatusDocumento(documento?.status) !== DOCUMENTO_STATUS.ASSINADO
}

export function isDocumentoAssinado(documento: DocumentoLike | null | undefined): boolean {
  return normalizarStatusDocumento(documento?.status) === DOCUMENTO_STATUS.ASSINADO
}

export function isDocumentoArquivado(documento: DocumentoLike | null | undefined): boolean {
  return normalizarStatusDocumento(documento?.status) === DOCUMENTO_STATUS.ARQUIVADO
}

export function normalizarDocumentoApi<T extends DocumentoLike>(documento: T): T & {
  status: DocumentoStatus | null
} {
  const status = normalizarStatusDocumento(documento?.status)

  return {
    ...documento,
    status,
  }
}

export function normalizarListaDocumentosApi<T extends DocumentoLike>(
  documentos: T[] | null | undefined,
): Array<T & {
  status: DocumentoStatus | null
}> {
  if (!Array.isArray(documentos)) {
    return [] as Array<T & {
      status: DocumentoStatus | null
    }>
  }

  return documentos.map((documento) => normalizarDocumentoApi(documento))
}

function hasDocumentoId(documento: DocumentoLike | null | undefined): boolean {
  return typeof documento?.documentoId === 'string' && documento.documentoId.length > 0
}

export function podeEditarDocumento(documento: DocumentoLike | null | undefined): boolean {
  return hasDocumentoId(documento)
    && !isDocumentoAssinado(documento)
    && !isDocumentoArquivado(documento)
}

export function podeAssinarDocumento(documento: DocumentoLike | null | undefined): boolean {
  return hasDocumentoId(documento)
    && !isDocumentoAssinado(documento)
    && !isDocumentoArquivado(documento)
}

export function podeCancelarAssinaturaDocumento(documento: DocumentoLike | null | undefined): boolean {
  return hasDocumentoId(documento)
    && isDocumentoAssinado(documento)
    && !isDocumentoArquivado(documento)
}

export function podeTramitarDocumento(documento: DocumentoLike | null | undefined): boolean {
  return hasDocumentoId(documento) && !isDocumentoArquivado(documento)
}

export function podeArquivarDocumento(documento: DocumentoLike | null | undefined): boolean {
  return hasDocumentoId(documento) && !isDocumentoArquivado(documento)
}

export {
  DOCUMENTO_STATUS,
}
