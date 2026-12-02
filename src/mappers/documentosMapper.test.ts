import { describe, expect, it } from 'vitest'

import {
  mapApiDocumentoDetalhe,
  mapApiDocumentoEnviado,
} from './documentosMapper'

describe('documentosMapper', () => {
  it('mapeia documento enviado para modelo interno com camelCase', () => {
    const documento = mapApiDocumentoEnviado({
      documentoId: 'doc-1',
      protocolo: 'PROC-1',
      titulo: 'Documento enviado',
      tipo: 'OFICIO',
      unidade_tramitadora: 'DGA',
      tramitado_em: '2026-03-12T10:00:00Z',
      status: 'ATIVO',
    })

    expect(documento).toEqual({
      origem: 'enviados',
      documentoId: 'doc-1',
      protocolo: 'PROC-1',
      titulo: 'Documento enviado',
      tipo: 'OFICIO',
      unidadeTramitadora: 'DGA',
      tramitadoEm: '2026-03-12T10:00:00Z',
      status: 'ATIVO',
      dataReferencia: '2026-03-12T10:00:00Z',
    })
  })

  it('prioriza status de recebimento ao mapear documento enviado', () => {
    const documento = mapApiDocumentoEnviado({
      documentoId: 'doc-3',
      protocolo: 'PROC-3',
      titulo: 'Documento aguardando aceite',
      tipo: 'OFICIO',
      unidade_tramitadora: 'DGA',
      tramitado_em: '2026-03-12T10:00:00Z',
      status: 'ATIVO',
      statusRecebimento: 'PENDENTE_RECEBIMENTO',
    })

    expect(documento.status).toBe('PENDENTE_RECEBIMENTO')
  })

  it('mapeia detalhe de documento preservando metadados necessários para edição', () => {
    const documento = mapApiDocumentoDetalhe({
      documentoId: 'doc-2',
      protocolo: 'PROC-2',
      titulo: 'Documento detalhado',
      tipo: 'PROCESSO',
      conteudo: 'Conteudo',
      status: 'ASSINADO',
      situacaoTramitacaoAtual: 'EM_TRAMITACAO',
      minuta: false,
      unidadeAtualId: 'unidade-1',
      criadoEm: '2026-03-12T11:00:00Z',
    })

    expect(documento).toEqual({
      origem: 'detalhe',
      documentoId: 'doc-2',
      protocolo: 'PROC-2',
      titulo: 'Documento detalhado',
      tipo: 'PROCESSO',
      conteudo: 'Conteudo',
      status: 'ASSINADO',
      situacaoTramitacaoAtual: 'EM_TRAMITACAO',
      minuta: false,
      unidadeAtualId: 'unidade-1',
      criadoEm: '2026-03-12T11:00:00Z',
      dataReferencia: '2026-03-12T11:00:00Z',
    })
  })
})
