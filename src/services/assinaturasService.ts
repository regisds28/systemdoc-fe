import apiClient from './api'

function idValido(id: string): boolean {
  return typeof id === 'string' && id.trim().length > 0
}

export async function confirmarAssinaturaDoDocumento(documentoId: string): Promise<void> {
  if (!idValido(documentoId)) {
    throw new Error('Documento invalido para assinatura.')
  }

  await apiClient.post('/assinaturas', {
    documentoIds: [documentoId.trim()],
  })
}

export async function confirmarAssinaturaDeDocumentos(documentoIds: string[] = []): Promise<void> {
  const idsValidos = documentoIds
    .filter(idValido)
    .map((id) => id.trim())

  if (idsValidos.length === 0) {
    throw new Error('Nenhum documento valido para assinatura.')
  }

  await apiClient.post('/assinaturas', {
    documentoIds: idsValidos,
  })
}

export async function cancelarAssinaturaDoDocumento(documentoId: string): Promise<void> {
  if (!idValido(documentoId)) {
    throw new Error('Documento invalido para cancelamento de assinatura.')
  }

  await apiClient.post('/cancelar-assinaturas', {
    documentoIds: [documentoId.trim()],
  })
}

export async function cancelarAssinaturaDeDocumentos(documentoIds: string[] = []): Promise<void> {
  const idsValidos = documentoIds
    .filter(idValido)
    .map((id) => id.trim())

  if (idsValidos.length === 0) {
    throw new Error('Nenhum documento valido para cancelamento de assinatura.')
  }

  await apiClient.post('/cancelar-assinaturas', {
    documentoIds: idsValidos,
  })
}
