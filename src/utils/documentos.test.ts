import { describe, expect, it } from 'vitest'

import {
  isDocumentoArquivado,
  isMinutaDocumento,
  normalizarStatusDocumento,
  podeArquivarDocumento,
  podeAssinarDocumento,
  podeCancelarAssinaturaDocumento,
  podeEditarDocumento,
} from './documentos'

describe('documentos utils', () => {
  it('normaliza status conhecido e ignora status desconhecido', () => {
    expect(normalizarStatusDocumento(' assinado ')).toBe('ASSINADO')
    expect(normalizarStatusDocumento('pendente')).toBeNull()
  })

  it('considera minuta quando documento ainda não foi assinado', () => {
    expect(isMinutaDocumento({ documentoId: '1', status: 'ATIVO' })).toBe(true)
    expect(isMinutaDocumento({ documentoId: '1', status: 'ASSINADO' })).toBe(false)
  })

  it('bloqueia ações em documento arquivado', () => {
    const documento = { documentoId: '1', status: 'ARQUIVADO' }

    expect(isDocumentoArquivado(documento)).toBe(true)
    expect(podeEditarDocumento(documento)).toBe(false)
    expect(podeAssinarDocumento(documento)).toBe(false)
    expect(podeArquivarDocumento(documento)).toBe(false)
  })

  it('permite editar e assinar enquanto o documento não estiver assinado', () => {
    const documentoAtivo = { documentoId: '1', status: 'ATIVO' }
    const documentoAssinado = { documentoId: '1', status: 'ASSINADO' }

    expect(podeEditarDocumento(documentoAtivo)).toBe(true)
    expect(podeAssinarDocumento(documentoAtivo)).toBe(true)
    expect(podeEditarDocumento(documentoAssinado)).toBe(false)
    expect(podeAssinarDocumento(documentoAssinado)).toBe(false)
  })

  it('permite cancelar a assinatura apenas quando o documento está assinado e não arquivado', () => {
    const documentoAtivo = { documentoId: '1', status: 'ATIVO' }
    const documentoAssinado = { documentoId: '1', status: 'ASSINADO' }
    const documentoArquivado = { documentoId: '1', status: 'ARQUIVADO' }

    expect(podeCancelarAssinaturaDocumento(documentoAtivo)).toBe(false)
    expect(podeCancelarAssinaturaDocumento(documentoAssinado)).toBe(true)
    expect(podeCancelarAssinaturaDocumento(documentoArquivado)).toBe(false)
  })
})
