import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

const documentosServiceMock = vi.hoisted(() => ({
  buscarDocumentos: vi.fn(),
  buscarDocumentosEnviados: vi.fn(),
}))

vi.mock('../services/documentosService', () => documentosServiceMock)

import { usePastaDocumentosStore } from './pastaDocumentosStore'

function createDeferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void

  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })

  return { promise, resolve, reject }
}

describe('pastaDocumentosStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('ignora resposta antiga da pasta enviados quando outra requisição do mesmo contexto já venceu', async () => {
    const store = usePastaDocumentosStore()
    const primeiraResposta = createDeferred<Array<Record<string, unknown>>>()
    const segundaResposta = createDeferred<Array<Record<string, unknown>>>()

    documentosServiceMock.buscarDocumentosEnviados
      .mockReturnValueOnce(primeiraResposta.promise)
      .mockReturnValueOnce(segundaResposta.promise)

    const primeiraCarga = store.carregarDocumentos({
      contexto: 'enviados:u-1',
      unidadeId: 'u-1',
      tipoPasta: 'enviados',
      recebido: true,
    })
    const segundaCarga = store.carregarDocumentos({
      contexto: 'enviados:u-1',
      unidadeId: 'u-2',
      tipoPasta: 'enviados',
      recebido: true,
    })

    segundaResposta.resolve([
      {
        origem: 'enviados',
        documentoId: 'doc-recente',
        protocolo: 'ENV-2',
        titulo: 'Recente',
        tipo: 'PROCESSO',
        unidadeTramitadora: 'DGA',
        tramitadoEm: '2026-03-13T10:00:00Z',
        status: 'RECEBIDA',
        dataReferencia: '2026-03-13T10:00:00Z',
      },
    ])

    await segundaCarga

    expect(store.linhasPorContexto['enviados:u-1']).toMatchObject([
      { documentoId: 'doc-recente' },
    ])

    primeiraResposta.resolve([
      {
        origem: 'enviados',
        documentoId: 'doc-antigo',
        protocolo: 'ENV-1',
        titulo: 'Antigo',
        tipo: 'PROCESSO',
        unidadeTramitadora: 'DGA',
        tramitadoEm: '2026-03-12T10:00:00Z',
        status: 'PENDENTE_RECEBIMENTO',
        dataReferencia: '2026-03-12T10:00:00Z',
      },
    ])

    await primeiraCarga

    expect(store.linhasPorContexto['enviados:u-1']).toMatchObject([
      { documentoId: 'doc-recente' },
    ])
    expect(store.carregandoPorContexto['enviados:u-1']).toBe(false)
  })
})
