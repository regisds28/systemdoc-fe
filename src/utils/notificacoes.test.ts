import { describe, expect, it } from 'vitest'

import {
  criarNotificacao,
  mensagemDocumentoConcluido,
  mensagemDocumentosConcluidos,
  mensagemItensIgnorados,
  mensagensErro,
  mensagensSucesso,
} from './notificacoes'

describe('notificacoes', () => {
  it('cria notificacao com posicao padrao', () => {
    expect(criarNotificacao('positive', 'ok')).toEqual({
      type: 'positive',
      message: 'ok',
      position: 'top-right',
    })
  })

  it('gera mensagem padrao para um documento', () => {
    expect(mensagemDocumentoConcluido('assinado', 'Contrato')).toBe(
      'Documento "Contrato" assinado com sucesso.',
    )
    expect(mensagemDocumentoConcluido('arquivado')).toBe(
      'Documento arquivado com sucesso.',
    )
  })

  it('gera mensagem padrao para varios documentos e itens ignorados', () => {
    expect(mensagemDocumentosConcluidos(3, 'assinados')).toBe(
      '3 documento(s) assinados com sucesso.',
    )
    expect(mensagemItensIgnorados(2, 'já estão arquivados')).toBe(
      '2 item(ns) foram ignorados porque já estão arquivados.',
    )
  })

  it('mantem catalogo de mensagens base legivel', () => {
    expect(mensagensErro.tramitarDocumento).toBe('Não foi possível tramitar o documento.')
    expect(mensagensSucesso.unidadeCadastrada).toBe('Unidade cadastrada com sucesso.')
  })
})
