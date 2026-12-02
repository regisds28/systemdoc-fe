import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import { useAreaTrabalhoStore } from './areaTrabalhoStore'
import { HttpResponse, delay, http, server } from '../test/msw'
import { criarApiDocumentoAreaTrabalho } from '../test/apiFixtures'

describe('areaTrabalhoStore integration', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('mantém apenas a resposta mais recente ao carregar documentos do mesmo contexto', async () => {
    server.use(
      http.get('http://localhost:8080/documentos/unidades/:unidadeId/ativos', async ({ params }) => {
        if (params.unidadeId === '1') {
          await delay(80)
          return HttpResponse.json([
            criarApiDocumentoAreaTrabalho({
              documentoId: 'doc-antigo',
              protocolo: 'PROC-OLD',
              titulo: 'Documento antigo',
            }),
          ])
        }

        await delay(10)
        return HttpResponse.json([
          criarApiDocumentoAreaTrabalho({
            documentoId: 'doc-atual',
            protocolo: 'PROC-NEW',
            titulo: 'Documento atual',
          }),
        ])
      }),
    )

    const store = useAreaTrabalhoStore()

    const primeiraCarga = store.carregarDocumentos({
      contexto: 'area-trabalho:1',
      unidadeId: '1',
    })
    const segundaCarga = store.carregarDocumentos({
      contexto: 'area-trabalho:1',
      unidadeId: '2',
    })

    await Promise.all([primeiraCarga, segundaCarga])

    expect(store.linhasPorContexto['area-trabalho:1']).toMatchObject([
      {
        documentoId: 'doc-atual',
        protocolo: 'PROC-NEW',
        titulo: 'Documento atual',
      },
    ])
    expect(store.carregandoPorContexto['area-trabalho:1']).toBe(false)
  })
})
