import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

const documentosServiceMock = vi.hoisted(() => ({
  buscarDocumentos: vi.fn(),
}))

vi.mock('../services/documentosService', () => documentosServiceMock)

import { useAreaTrabalhoStore } from './areaTrabalhoStore'

function createDeferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void

  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })

  return { promise, resolve, reject }
}

describe('areaTrabalhoStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('ignora resposta antiga quando uma nova carga para o mesmo contexto termina depois', async () => {
    const store = useAreaTrabalhoStore()
    const primeiraResposta = createDeferred<Array<Record<string, unknown>>>()
    const segundaResposta = createDeferred<Array<Record<string, unknown>>>()

    documentosServiceMock.buscarDocumentos
      .mockReturnValueOnce(primeiraResposta.promise)
      .mockReturnValueOnce(segundaResposta.promise)

    const primeiraCarga = store.carregarDocumentos({ contexto: 'area:u-1', unidadeId: 'u-1' })
    const segundaCarga = store.carregarDocumentos({ contexto: 'area:u-1', unidadeId: 'u-2' })

    segundaResposta.resolve([
      {
        origem: 'area-trabalho',
        documentoId: 'doc-novo',
        protocolo: 'PROC-2',
        titulo: 'Novo',
        tipo: 'OFICIO',
        status: 'ATIVO',
        dataReferencia: null,
      },
    ])

    await segundaCarga

    expect(store.linhasPorContexto['area:u-1']).toMatchObject([
      { documentoId: 'doc-novo' },
    ])
    expect(store.carregandoPorContexto['area:u-1']).toBe(false)

    primeiraResposta.resolve([
      {
        origem: 'area-trabalho',
        documentoId: 'doc-antigo',
        protocolo: 'PROC-1',
        titulo: 'Antigo',
        tipo: 'OFICIO',
        status: 'ATIVO',
        dataReferencia: null,
      },
    ])

    await primeiraCarga

    expect(store.linhasPorContexto['area:u-1']).toMatchObject([
      { documentoId: 'doc-novo' },
    ])
    expect(store.carregandoPorContexto['area:u-1']).toBe(false)
  })
})
