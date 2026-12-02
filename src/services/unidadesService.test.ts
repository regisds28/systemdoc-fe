import { beforeEach, describe, expect, it, vi } from 'vitest'

const apiMock = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
}))

vi.mock('./api', () => ({
  default: apiMock,
}))

import { buscarUnidades, criarUnidade } from './unidadesService'

describe('unidadesService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('mapeia a paginação de unidades para a lista interna', async () => {
    apiMock.get.mockResolvedValue({
      data: {
        content: [
          {
            id: 'unidade-1',
            sigla: 'DGA',
            nome: 'Diretoria Geral',
            ativa: true,
            criadaEm: '2026-03-12T09:00:00Z',
          },
        ],
        page: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
      },
    })

    const unidades = await buscarUnidades()

    expect(apiMock.get).toHaveBeenCalledWith('/unidades-tramitadoras', {
      params: { page: 0, size: 100 },
    })
    expect(unidades).toEqual([
      {
        id: 'unidade-1',
        sigla: 'DGA',
        nome: 'Diretoria Geral',
        ativa: true,
        criadaEm: '2026-03-12T09:00:00Z',
      },
    ])
  })

  it('normaliza payload de criação de unidade', async () => {
    apiMock.post.mockResolvedValue({
      data: {
        id: 'unidade-2',
        sigla: 'SEGEP',
        nome: 'Secretaria',
        ativa: true,
        criadaEm: '2026-03-12T09:30:00Z',
      },
    })

    const unidade = await criarUnidade({
      sigla: ' SEGEP ',
      nome: ' Secretaria ',
    })

    expect(apiMock.post).toHaveBeenCalledWith('/unidades-tramitadoras', {
      sigla: 'SEGEP',
      nome: 'Secretaria',
    })
    expect(unidade.id).toBe('unidade-2')
  })
})
