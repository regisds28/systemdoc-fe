import { beforeEach, describe, expect, it, vi } from 'vitest'

const apiMock = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
}))

const tramitacoesMock = vi.hoisted(() => ({
  receberTramitacao: vi.fn(),
  recusarTramitacao: vi.fn(),
}))

vi.mock('./api', () => ({
  default: apiMock,
}))

vi.mock('./tramitacoesService', () => tramitacoesMock)

import {
  buscarDocumentoDetalhe,
  buscarDocumentos,
  buscarDocumentosEnviados,
  criarDocumento,
  editarDocumento,
  receberDocumento,
  recusarDocumento,
} from './documentosService'

describe('documentosService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('busca documentos ativos usando o endpoint correto', async () => {
    apiMock.get.mockResolvedValue({
      data: [
        {
          documentoId: 'doc-1',
          protocolo: 'PROC-1',
          titulo: 'Ativo',
          tipo: 'OFICIO',
          status: 'ATIVO',
        },
      ],
    })

    const documentos = await buscarDocumentos('unidade-1')

    expect(apiMock.get).toHaveBeenCalledWith('/documentos/unidades/unidade-1/ativos')
    expect(documentos).toEqual([
      {
        origem: 'area-trabalho',
        documentoId: 'doc-1',
        protocolo: 'PROC-1',
        titulo: 'Ativo',
        tipo: 'OFICIO',
        status: 'ATIVO',
        dataReferencia: null,
      },
    ])
  })

  it('mapeia documentos enviados para o modelo interno', async () => {
    apiMock.get.mockResolvedValue({
      data: [
        {
          documentoId: 'doc-2',
          protocolo: 'PROC-2',
          titulo: 'Enviado',
          tipo: 'PROCESSO',
          unidade_tramitadora: 'DEST',
          tramitado_em: '2026-03-12T10:00:00Z',
          status: 'ATIVO',
          statusRecebimento: 'RECEBIDA',
        },
      ],
    })

    const documentos = await buscarDocumentosEnviados('unidade-1')

    expect(apiMock.get).toHaveBeenCalledWith('/documentos/unidades/unidade-1/enviados')
    expect(documentos[0]).toMatchObject({
      origem: 'enviados',
      unidadeTramitadora: 'DEST',
      tramitadoEm: '2026-03-12T10:00:00Z',
      status: 'RECEBIDA',
      dataReferencia: '2026-03-12T10:00:00Z',
    })
  })

  it('mapeia resposta de criação para detalhe de documento', async () => {
    apiMock.post.mockResolvedValue({
      data: {
        documentoId: 'doc-3',
        protocolo: 'PROC-3',
        titulo: 'Novo',
        tipo: 'OFICIO',
        conteudo: 'Conteudo',
        status: 'ATIVO',
        situacaoTramitacaoAtual: null,
        minuta: true,
        unidadeAtualId: 'unidade-1',
        criadoEm: '2026-03-12T12:00:00Z',
      },
    })

    const documento = await criarDocumento({
      unidadeAtualId: 'unidade-1',
      protocolo: ' PROC-3 ',
      titulo: 'Novo',
      tipo: 'OFICIO',
      conteudo: ' Conteudo ',
    })

    expect(apiMock.post).toHaveBeenCalledWith('/documentos', {
      unidadeAtualId: 'unidade-1',
      protocolo: 'PROC-3',
      titulo: 'Novo',
      tipo: 'OFICIO',
      conteudo: 'Conteudo',
    })
    expect(documento).toMatchObject({
      origem: 'detalhe',
      documentoId: 'doc-3',
      criadoEm: '2026-03-12T12:00:00Z',
    })
  })

  it('busca detalhe do documento usando o endpoint correto', async () => {
    apiMock.get.mockResolvedValue({
      data: {
        documentoId: 'doc-9',
        protocolo: 'PROC-9',
        titulo: 'Detalhe',
        tipo: 'OFICIO',
        conteudo: 'Conteudo detalhado',
        status: 'ATIVO',
        situacaoTramitacaoAtual: null,
        minuta: true,
        unidadeAtualId: 'unidade-1',
        criadoEm: '2026-03-12T09:00:00Z',
      },
    })

    const documento = await buscarDocumentoDetalhe('doc-9')

    expect(apiMock.get).toHaveBeenCalledWith('/documentos/doc-9')
    expect(documento).toMatchObject({
      origem: 'detalhe',
      documentoId: 'doc-9',
      conteudo: 'Conteudo detalhado',
      dataReferencia: '2026-03-12T09:00:00Z',
    })
  })

  it('encaminha recebimento e recusa para o service de tramitações', async () => {
    tramitacoesMock.receberTramitacao.mockResolvedValue({ id: 'tram-1' })
    tramitacoesMock.recusarTramitacao.mockResolvedValue({ id: 'tram-1' })

    await receberDocumento('tram-1')
    await recusarDocumento('tram-1', { motivo: 'Duplicado' })

    expect(tramitacoesMock.receberTramitacao).toHaveBeenCalledWith('tram-1')
    expect(tramitacoesMock.recusarTramitacao).toHaveBeenCalledWith('tram-1', 'Duplicado')
  })

  it('mapeia resposta de edição para detalhe', async () => {
    apiMock.patch.mockResolvedValue({
      data: {
        documentoId: 'doc-4',
        protocolo: 'PROC-4',
        titulo: 'Editado',
        tipo: 'OFICIO',
        conteudo: 'Conteudo novo',
        status: 'ASSINADO',
        situacaoTramitacaoAtual: null,
        minuta: false,
        unidadeAtualId: 'unidade-1',
        criadoEm: '2026-03-12T13:00:00Z',
      },
    })

    const documento = await editarDocumento('doc-4', {
      titulo: 'Editado',
      tipo: 'OFICIO',
      conteudo: 'Conteudo novo',
    })

    expect(apiMock.patch).toHaveBeenCalledWith('/documentos/doc-4', {
      titulo: 'Editado',
      tipo: 'OFICIO',
      conteudo: 'Conteudo novo',
    })
    expect(documento.status).toBe('ASSINADO')
  })
})
