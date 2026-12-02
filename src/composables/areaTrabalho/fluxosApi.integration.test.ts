import { beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, ref } from 'vue'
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

vi.mock('vue-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('vue-router')>()

  return {
    ...actual,
    useRoute: () => ({
      params: {
        unidadeId: '1',
      },
    }),
  }
})

import { useAreaTrabalhoStore } from '../../stores/areaTrabalhoStore'
import { useCriacaoDocumento } from './useCriacaoDocumento'
import { useEdicaoDocumento } from './useEdicaoDocumento'
import { useTramitacaoDocumento } from './useTramitacaoDocumento'
import { HttpResponse, http, server } from '../../test/msw'
import {
  criarApiDocumentoDetalhe,
  criarApiTramitacao,
} from '../../test/apiFixtures'
import type { DocumentoAreaTrabalhoLinha } from '../../types/models'

function criarRefComputado<T>(valorInicial: T) {
  const estado = ref(valorInicial)

  return {
    estado,
    ref: computed({
      get: () => estado.value,
      set: (value) => {
        estado.value = value
      },
    }),
  }
}

function criarLinhaAreaTrabalho(
  overrides: Partial<DocumentoAreaTrabalhoLinha> = {},
): DocumentoAreaTrabalhoLinha {
  return {
    origem: 'area-trabalho',
    documentoId: 'doc-1',
    protocolo: 'PROC-001',
    titulo: 'Documento base',
    tipo: 'Ofício',
    status: 'ATIVO',
    dataReferencia: null,
    ...overrides,
  } as DocumentoAreaTrabalhoLinha
}

describe('fluxos da area de trabalho com API mockada', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    quasarMocks.quasar.notify.mockReset()
  })

  it('cria documento via API, atualiza a store e trata erro com detail do backend', async () => {
    const store = useAreaTrabalhoStore()
    const contexto = computed(() => 'area-trabalho:1')
    const modalNovoDocumento = criarRefComputado(true)

    store.setLinhas(contexto.value, [
      criarLinhaAreaTrabalho({
        documentoId: 'doc-existente',
        protocolo: 'PROC-OLD',
        titulo: 'Documento existente',
      }),
    ])

    let payloadRecebido: Record<string, unknown> | null = null

    server.use(
      http.post('http://localhost:8080/documentos', async ({ request }) => {
        payloadRecebido = await request.json() as Record<string, unknown>

        return HttpResponse.json(criarApiDocumentoDetalhe({
          documentoId: 'doc-novo',
          protocolo: 'PROTO-123',
          titulo: 'Documento novo',
          tipo: 'Memorando',
          conteudo: 'Conteúdo novo',
        }))
      }),
    )

    const criacao = useCriacaoDocumento({
      props: {
        unidadeId: '1',
        unidadeSigla: 'DCO',
        unidadeLabel: 'DCO',
        unidades: [],
      },
      contexto,
      linhas: computed(() => store.linhasPorContexto[contexto.value] || []),
      modalNovoDocumento: modalNovoDocumento.ref,
      documentosStore: store,
    })

    await criacao.criarNovoDocumento({
      protocolo: '  PROTO-123  ',
      titulo: ' Documento novo ',
      tipo: 'Memorando',
      conteudo: ' Conteúdo novo ',
    })

    expect(payloadRecebido).toEqual({
      unidadeAtualId: '1',
      protocolo: 'PROTO-123',
      titulo: 'Documento novo',
      tipo: 'Memorando',
      conteudo: 'Conteúdo novo',
    })
    expect(store.linhasPorContexto[contexto.value][0]).toMatchObject({
      documentoId: 'doc-novo',
      titulo: 'Documento novo',
      conteudo: 'Conteúdo novo',
    })
    expect(modalNovoDocumento.estado.value).toBe(false)
    expect(quasarMocks.quasar.notify).toHaveBeenCalledWith({
      type: 'positive',
      message: 'Documento criado com sucesso.',
      position: 'top-right',
    })

    server.use(
      http.post('http://localhost:8080/documentos', () => (
        HttpResponse.json({ detail: 'Protocolo já utilizado.' }, { status: 400 })
      )),
    )

    await criacao.criarNovoDocumento({
      protocolo: 'X',
      titulo: 'Documento inválido',
      tipo: 'Ofício',
      conteudo: 'Conteúdo',
    })

    expect(quasarMocks.quasar.notify).toHaveBeenLastCalledWith({
      type: 'negative',
      message: 'Protocolo já utilizado.',
      position: 'top-right',
    })
  })

  it('busca detalhe, confirma edição e atualiza a linha na store', async () => {
    const store = useAreaTrabalhoStore()
    const contexto = computed(() => 'area-trabalho:1')
    const modalEditar = criarRefComputado(false)

    store.setLinhas(contexto.value, [
      criarLinhaAreaTrabalho({
        documentoId: 'doc-edicao',
        protocolo: 'PROC-EDIT',
        titulo: 'Documento antes da edição',
        tipo: 'Ofício',
      }),
    ])

    server.use(
      http.get('http://localhost:8080/documentos/:documentoId', ({ params }) => (
        HttpResponse.json(criarApiDocumentoDetalhe({
          documentoId: String(params.documentoId),
          protocolo: 'PROC-EDIT',
          titulo: 'Documento antes da edição',
          tipo: 'Ofício',
          conteudo: 'Conteúdo carregado',
        }))
      )),
      http.patch('http://localhost:8080/documentos/:documentoId', async ({ params, request }) => {
        const body = await request.json() as Record<string, string>

        return HttpResponse.json(criarApiDocumentoDetalhe({
          documentoId: String(params.documentoId),
          protocolo: 'PROC-EDIT',
          titulo: body.titulo,
          tipo: body.tipo,
          conteudo: body.conteudo,
        }))
      }),
    )

    const edicao = useEdicaoDocumento({
      contexto,
      modalEditar: modalEditar.ref,
      documentosStore: store,
    })

    await edicao.abrirDocumento(store.linhasPorContexto[contexto.value][0])

    expect(store.getUi(contexto.value)).toMatchObject({
      idDocumentoEditando: 'doc-edicao',
      modalEditar: true,
    })
    expect(store.linhasPorContexto[contexto.value][0]).toMatchObject({
      documentoId: 'doc-edicao',
      conteudo: 'Conteúdo carregado',
    })

    await edicao.confirmarEdicao({
      documentoId: 'doc-edicao',
      titulo: 'Documento editado',
      tipo: 'Relatório',
      conteudo: 'Conteúdo atualizado',
    })

    expect(store.getUi(contexto.value).idDocumentoEditando).toBeNull()
    expect(modalEditar.estado.value).toBe(false)
    expect(store.linhasPorContexto[contexto.value][0]).toMatchObject({
      documentoId: 'doc-edicao',
      titulo: 'Documento editado',
      tipo: 'Relatório',
      conteudo: 'Conteúdo atualizado',
    })
    expect(quasarMocks.quasar.notify).toHaveBeenLastCalledWith({
      type: 'positive',
      message: 'Documento atualizado com sucesso.',
      position: 'top-right',
    })
  })

  it('tramita documento via API e remove a linha do contexto atual', async () => {
    const store = useAreaTrabalhoStore()
    const contexto = computed(() => 'area-trabalho:1')
    const modalTramitar = criarRefComputado(false)
    const selecionados = criarRefComputado<DocumentoAreaTrabalhoLinha[]>([])

    const linha = criarLinhaAreaTrabalho({
      documentoId: 'doc-tramitar',
      protocolo: 'PROC-TRAM',
      titulo: 'Documento para tramitação',
    })

    store.setLinhas(contexto.value, [linha])
    selecionados.estado.value = [linha]

    let payloadRecebido: Record<string, unknown> | null = null

    server.use(
      http.post('http://localhost:8080/tramitacoes', async ({ request }) => {
        payloadRecebido = await request.json() as Record<string, unknown>

        return HttpResponse.json(criarApiTramitacao({
          documentoId: 'doc-tramitar',
          unidadeOrigemId: '1',
          unidadeDestinoId: '2',
        }))
      }),
    )

    const tramitacao = useTramitacaoDocumento({
      props: {
        unidadeId: '1',
        unidadeSigla: 'DCO',
        unidadeLabel: 'DCO',
        unidades: [],
      },
      contexto,
      linhas: computed(() => store.linhasPorContexto[contexto.value] || []),
      selecionados: selecionados.ref,
      modalTramitar: modalTramitar.ref,
      documentosStore: store,
    })

    tramitacao.tramitarDocumento(linha)

    expect(store.getUi(contexto.value)).toMatchObject({
      idDocumentoTramitar: 'doc-tramitar',
      modalTramitar: true,
    })

    await tramitacao.confirmarTramitacao({
      documentoId: 'doc-tramitar',
      unidadeDestinoId: '2',
      despacho: 'Encaminhar para análise',
    })

    expect(payloadRecebido).toEqual({
      documentoId: 'doc-tramitar',
      unidadeOrigemId: '1',
      unidadeDestinoId: '2',
      despachante: 'DCO',
      despacho: 'Encaminhar para análise',
    })
    expect(store.linhasPorContexto[contexto.value]).toEqual([])
    expect(selecionados.estado.value).toEqual([])
    expect(modalTramitar.estado.value).toBe(false)
    expect(store.getUi(contexto.value).idDocumentoTramitar).toBeNull()
    expect(quasarMocks.quasar.notify).toHaveBeenLastCalledWith({
      type: 'positive',
      message: 'Documento tramitado com sucesso.',
      position: 'top-right',
    })
  })
})
