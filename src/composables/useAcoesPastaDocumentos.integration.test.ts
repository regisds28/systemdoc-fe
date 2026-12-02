import { beforeEach, describe, expect, it, vi } from 'vitest'
import { computed } from 'vue'
import { createPinia, setActivePinia } from 'pinia'

const quasarMocks = vi.hoisted(() => ({
  quasar: {
    notify: vi.fn(),
  },
}))

vi.mock('quasar', async (importOriginal) => {
  const actual = await importOriginal<typeof import('quasar')>()

  return {
    ...actual,
    useQuasar: () => quasarMocks.quasar,
  }
})

import { usePastaDocumentosStore } from '../stores/pastaDocumentosStore'
import { useAcoesPastaDocumentos } from './useAcoesPastaDocumentos'
import { HttpResponse, http, server } from '../test/msw'
import {
  criarApiDocumentoAReceber,
  criarApiTramitacao,
} from '../test/apiFixtures'
import type { DocumentoAReceber } from '../types/models'

function criarLinhaAReceber(
  overrides: Partial<DocumentoAReceber> = {},
): DocumentoAReceber {
  return {
    origem: 'a-receber',
    tramitacaoId: 'tram-1',
    documentoId: 'doc-1',
    protocolo: 'PROC-001',
    titulo: 'Documento pendente',
    tipo: 'Ofício',
    status: 'ATIVO',
    dataReferencia: null,
    ...overrides,
  }
}

describe('useAcoesPastaDocumentos integration', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    quasarMocks.quasar.notify.mockReset()
  })

  it('recebe documento via API, remove da store e emite evento de atualização', async () => {
    const store = usePastaDocumentosStore()
    const contexto = computed(() => 'a-receber:1')
    const emit = vi.fn()
    const linha = criarLinhaAReceber()

    store.setLinhas(contexto.value, [linha])

    server.use(
      http.patch('http://localhost:8080/tramitacoes/:tramitacaoId/recebimentos', ({ params }) => (
        HttpResponse.json(criarApiTramitacao({
          id: String(params.tramitacaoId),
          documentoId: 'doc-1',
          recebidoEm: '2026-03-13T11:00:00Z',
          statusRecebimento: 'RECEBIDA',
        }))
      )),
    )

    const acoes = useAcoesPastaDocumentos({
      props: {
        title: 'A Receber',
        unidadeId: '1',
        unidadeLabel: 'DCO',
        tipoPasta: 'documentos',
        recebido: false,
        unidades: [],
      },
      contexto,
      documentosStore: store,
      emit,
    })

    await acoes.receberDocumentoSelecionado(linha)

    expect(store.linhasPorContexto[contexto.value]).toEqual([])
    expect(emit).toHaveBeenCalledWith('documento-recebido', {
      documentoId: 'doc-1',
      unidadeId: '1',
      unidadeLabel: 'DCO',
    })
    expect(quasarMocks.quasar.notify).toHaveBeenCalledWith({
      type: 'positive',
      message: 'Documento "Documento pendente" recebido com sucesso.',
      position: 'top-right',
    })
  })

  it('mantém documento na store e mostra detail do backend ao recusar com erro', async () => {
    const store = usePastaDocumentosStore()
    const contexto = computed(() => 'a-receber:1')
    const linha = criarLinhaAReceber({
      documentoId: 'doc-2',
      tramitacaoId: 'tram-2',
      titulo: 'Documento com erro',
    })

    store.setLinhas(contexto.value, [linha])

    server.use(
      http.patch('http://localhost:8080/tramitacoes/:tramitacaoId/recusas', async ({ request, params }) => {
        const body = await request.json() as Record<string, string>

        expect(params.tramitacaoId).toBe('tram-2')
        expect(body).toEqual({
          justificativaRecusa: 'Motivo detalhado',
        })

        return HttpResponse.json({ detail: 'Justificativa inconsistente.' }, { status: 400 })
      }),
    )

    const acoes = useAcoesPastaDocumentos({
      props: {
        title: 'A Receber',
        unidadeId: '1',
        unidadeLabel: 'DCO',
        tipoPasta: 'documentos',
        recebido: false,
        unidades: [],
      },
      contexto,
      documentosStore: store,
      emit: vi.fn(),
    })

    acoes.abrirRecusa(linha)

    await acoes.confirmarRecusa({
      tramitacaoId: 'tram-2',
      documentoId: 'doc-2',
      motivo: '  Motivo detalhado  ',
    })

    expect(acoes.modalRecusar.value).toBe(true)
    expect(store.linhasPorContexto[contexto.value]).toMatchObject([
      {
        documentoId: 'doc-2',
        titulo: 'Documento com erro',
      },
    ])
    expect(quasarMocks.quasar.notify).toHaveBeenLastCalledWith({
      type: 'negative',
      message: 'Justificativa inconsistente.',
      position: 'top-right',
    })
  })

  it('carrega documentos pendentes via store e API mockada', async () => {
    const store = usePastaDocumentosStore()
    const contexto = computed(() => 'a-receber:1')

    server.use(
      http.get('http://localhost:8080/documentos/unidades/:unidadeId/pendentes-recebimento', ({ params, request }) => {
        expect(params.unidadeId).toBe('1')
        expect(new URL(request.url).pathname).toBe('/documentos/unidades/1/pendentes-recebimento')

        return HttpResponse.json([
          criarApiDocumentoAReceber({
            documentoId: 'doc-carregado',
            tramitacaoId: 'tram-carregado',
            titulo: 'Documento carregado',
          }),
        ])
      }),
    )

    const acoes = useAcoesPastaDocumentos({
      props: {
        title: 'A Receber',
        unidadeId: '1',
        unidadeLabel: 'DCO',
        tipoPasta: 'documentos',
        recebido: false,
        unidades: [],
      },
      contexto,
      documentosStore: store,
      emit: vi.fn(),
    })

    await acoes.carregarDocumentos()

    expect(store.linhasPorContexto[contexto.value]).toMatchObject([
      {
        documentoId: 'doc-carregado',
        tramitacaoId: 'tram-carregado',
        titulo: 'Documento carregado',
      },
    ])
  })
})
