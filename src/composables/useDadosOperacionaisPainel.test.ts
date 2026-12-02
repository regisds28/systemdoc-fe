import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'

const documentosServiceMock = vi.hoisted(() => ({
  buscarDocumentos: vi.fn(),
  buscarDocumentosEnviados: vi.fn(),
}))

const errorMock = vi.hoisted(() => ({
  getErrorMessage: vi.fn(),
}))

vi.mock('../services/documentosService', () => documentosServiceMock)
vi.mock('../services/api/error', () => errorMock)

import { useDadosOperacionaisPainel } from './useDadosOperacionaisPainel'

function createDeferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void

  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })

  return { promise, resolve, reject }
}

describe('useDadosOperacionaisPainel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('ignora erro de requisição antiga quando uma carga mais recente já concluiu', async () => {
    const unidadeId = ref('u-1')
    const primeiraAreaTrabalho = createDeferred<Array<Record<string, unknown>>>()

    documentosServiceMock.buscarDocumentos.mockImplementation((id: string, opcoes?: { recebido?: boolean; status?: string }) => {
      if (id === 'u-1' && opcoes?.recebido === true && !opcoes?.status) {
        return primeiraAreaTrabalho.promise
      }

      if (id === 'u-2' && opcoes?.recebido === true && !opcoes?.status) {
        return Promise.resolve([
          {
            origem: 'area-trabalho',
            documentoId: 'doc-atual',
            protocolo: 'PROC-ATUAL',
            titulo: 'Atual',
            tipo: 'OFICIO',
            status: 'ATIVO',
            dataReferencia: null,
          },
        ])
      }

      return Promise.resolve([])
    })

    documentosServiceMock.buscarDocumentosEnviados.mockImplementation((id: string) => {
      if (id === 'u-2') {
        return Promise.resolve([
          {
            origem: 'enviados',
            documentoId: 'env-atual',
            protocolo: 'ENV-ATUAL',
            titulo: 'Enviado atual',
            tipo: 'PROCESSO',
            unidadeTramitadora: 'DGA',
            tramitadoEm: '2026-03-13T10:00:00Z',
            status: 'RECEBIDA',
            dataReferencia: '2026-03-13T10:00:00Z',
          },
        ])
      }

      return Promise.resolve([])
    })

    errorMock.getErrorMessage.mockReturnValue('erro tratado')

    const painel = useDadosOperacionaisPainel({ unidadeId })

    const primeiraCarga = painel.carregarDadosOperacionais()
    unidadeId.value = 'u-2'
    await painel.carregarDadosOperacionais()

    expect(painel.linhasAreaTrabalho.value).toMatchObject([
      { documentoId: 'doc-atual' },
    ])
    expect(painel.linhasEnviados.value).toMatchObject([
      { documentoId: 'env-atual' },
    ])
    expect(painel.erroOperacional.value).toBe('')

    primeiraAreaTrabalho.reject(new Error('timeout antigo'))
    await primeiraCarga

    expect(painel.linhasAreaTrabalho.value).toMatchObject([
      { documentoId: 'doc-atual' },
    ])
    expect(painel.erroOperacional.value).toBe('')
    expect(errorMock.getErrorMessage).not.toHaveBeenCalled()
  })
})
