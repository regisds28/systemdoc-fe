import { describe, expect, it } from 'vitest'

import { useDocumentoPermissoes } from './useDocumentoPermissoes'

describe('useDocumentoPermissoes', () => {
  const {
    canAssinar,
    canCancelarAssinatura,
    getEditarTooltip,
    getAssinarTooltip,
    getAssinarColor,
  } = useDocumentoPermissoes()

  it('explica edição com base no status real do documento', () => {
    expect(getEditarTooltip({ documentoId: '1', status: 'ATIVO' })).toBe('Editar')
    expect(getEditarTooltip({ documentoId: '1', status: 'ASSINADO' })).toBe('Documento assinado')
    expect(getEditarTooltip({ documentoId: '1', status: 'ARQUIVADO' })).toBe('Documento arquivado')
  })

  it('explica assinatura com base no status real do documento', () => {
    expect(getAssinarTooltip({ documentoId: '1', status: 'ATIVO' })).toBe('Assinar documento')
    expect(getAssinarTooltip({ documentoId: '1', status: 'ASSINADO' })).toBe('Cancelar Assinatura')
    expect(getAssinarTooltip({ documentoId: '1', status: 'ARQUIVADO' })).toBe('Documento arquivado')
  })

  it('permite cancelar a assinatura apenas quando o documento já está assinado e não arquivado', () => {
    expect(canCancelarAssinatura({ documentoId: '1', status: 'ATIVO' })).toBe(false)
    expect(canCancelarAssinatura({ documentoId: '1', status: 'ASSINADO' })).toBe(true)
    expect(canCancelarAssinatura({ documentoId: '1', status: 'ARQUIVADO' })).toBe(false)
  })

  it('mantém a ação de assinar/cancelar ativa em documentos assinados, mas não em arquivados', () => {
    expect(canAssinar({ documentoId: '1', status: 'ASSINADO' })).toBe(false)
    expect(canCancelarAssinatura({ documentoId: '1', status: 'ASSINADO' })).toBe(true)
    expect(canAssinar({ documentoId: '1', status: 'ARQUIVADO' })).toBe(false)
    expect(canCancelarAssinatura({ documentoId: '1', status: 'ARQUIVADO' })).toBe(false)
  })

  it('usa a cor vermelha (negative) apenas quando a ação disponível é cancelar assinatura', () => {
    expect(getAssinarColor({ documentoId: '1', status: 'ATIVO' })).toBe('secondary')
    expect(getAssinarColor({ documentoId: '1', status: 'ASSINADO' })).toBe('negative')
    expect(getAssinarColor({ documentoId: '1', status: 'ARQUIVADO' })).toBe('secondary')
  })
})
