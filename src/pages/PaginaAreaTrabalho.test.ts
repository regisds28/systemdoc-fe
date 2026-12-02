import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { DOMWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'

const paginaMocks = vi.hoisted(() => ({
  store: null as unknown,
  criarAcoes: null as unknown,
}))

vi.mock('pinia', async (importOriginal) => {
  const actual = await importOriginal<typeof import('pinia')>()

  return {
    ...actual,
    storeToRefs: (store: {
      linhasPorContexto: unknown;
      carregandoPorContexto: unknown;
    }) => ({
      linhasPorContexto: store.linhasPorContexto,
      carregandoPorContexto: store.carregandoPorContexto,
    }),
  }
})

vi.mock('../stores/areaTrabalhoStore', () => ({
  useAreaTrabalhoStore: () => paginaMocks.store,
}))

vi.mock('../composables/useAcoesAreaTrabalho', () => ({
  useAcoesAreaTrabalho: (options: unknown) => (
    paginaMocks.criarAcoes as (params: unknown) => unknown
  )(options),
}))

import PaginaAreaTrabalho from './PaginaAreaTrabalho.vue'
import { mountWithApp } from '../test/mountWithApp'
import {
  QInputStub,
  QSelectStub,
  QTableStub,
  QTdStub,
  criarAcoesAreaTrabalhoController,
  criarModalStub,
  criarPropsPaginaAreaTrabalho,
  criarRotasPaginaAreaTrabalho,
  criarStoreAreaTrabalhoMock,
} from './paginaAreaTrabalho.fixtures'

function findButtonByText(
  wrapper: { findAll: (selector: string) => DOMWrapper<Element>[] },
  label: string,
) {
  const button = wrapper.findAll('button').find((item) => item.text().includes(label))
  if (!button) {
    throw new Error(`Botão "${label}" não encontrado.`)
  }

  return button
}

function getRowButtons(
  wrapper: { get: (selector: string) => { findAll: (selector: string) => DOMWrapper<Element>[] } },
  rowId: string,
) {
  return wrapper.get(`[data-row-id="${rowId}"]`).findAll('button')
}

function criarStubsGlobais() {
  return {
    QInput: QInputStub,
    QSelect: QSelectStub,
    QTable: QTableStub,
    QTd: QTdStub,
    ModalNovoDocumento: criarModalStub('ModalNovoDocumentoStub', 'modal-novo-documento'),
    ModalTramitacao: criarModalStub('ModalTramitacaoStub', 'modal-tramitacao'),
    ModalAssinatura: criarModalStub('ModalAssinaturaStub', 'modal-assinatura'),
    ModalCancelarAssinatura: criarModalStub('ModalCancelarAssinaturaStub', 'modal-cancelar-assinatura'),
    ModalArquivamento: criarModalStub('ModalArquivamentoStub', 'modal-arquivamento'),
    ModalEdicaoDocumento: criarModalStub('ModalEdicaoDocumentoStub', 'modal-edicao'),
  }
}

function criarContexto(props = criarPropsPaginaAreaTrabalho(), storeOptions: Parameters<typeof criarStoreAreaTrabalhoMock>[0] = {}) {
  const contexto = `area-trabalho:${props.unidadeId || 'sem-unidade'}`
  const store = criarStoreAreaTrabalhoMock({
    contexto,
    ...storeOptions,
  })
  const acoes = criarAcoesAreaTrabalhoController()

  paginaMocks.store = store
  paginaMocks.criarAcoes = (options: unknown) => acoes.construirRetorno(
    options as Parameters<typeof acoes.construirRetorno>[0],
  )

  return {
    contexto,
    store,
    acoes,
    props,
  }
}

async function montarPagina({
  props = criarPropsPaginaAreaTrabalho(),
  storeOptions,
}: {
  props?: ReturnType<typeof criarPropsPaginaAreaTrabalho>;
  storeOptions?: Parameters<typeof criarStoreAreaTrabalhoMock>[0];
} = {}) {
  const contexto = criarContexto(props, storeOptions)

  const wrapper = await mountWithApp(PaginaAreaTrabalho, {
    props,
    routes: criarRotasPaginaAreaTrabalho(),
    initialRoute: `/unidades/${props.unidadeId || 'sem-unidade'}/area-trabalho`,
    global: {
      stubs: criarStubsGlobais(),
    },
  })

  return {
    wrapper,
    ...contexto,
  }
}

describe('PaginaAreaTrabalho', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renderiza resumo, tabela e dispara o carregamento inicial sem mostrar arquivados', async () => {
    const { wrapper, acoes } = await montarPagina()

    expect(acoes.carregarDocumentos).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).toContain('Área de Trabalho')
    expect(wrapper.text()).toContain('DCO - Diretoria de Comunicação')

    const valoresResumo = wrapper.findAll('.summary-value').map((item) => item.text())
    expect(valoresResumo).toEqual(['1', '1', '1'])

    const linhas = wrapper.findAll('.table-row')
    expect(linhas).toHaveLength(3)
    expect(wrapper.text()).toContain('Minuta de ofício')
    expect(wrapper.text()).toContain('Relatório assinado')
    expect(wrapper.text()).toContain('Processo administrativo')
    expect(wrapper.text()).not.toContain('Documento arquivado')
  })

  it('aplica filtros por protocolo, título, tipo e status', async () => {
    const { wrapper } = await montarPagina()

    await wrapper.get('input[aria-label="Protocolo"]').setValue('PROC-002')
    expect(wrapper.findAll('.table-row')).toHaveLength(1)
    expect(wrapper.text()).toContain('Relatório assinado')

    await wrapper.get('input[aria-label="Protocolo"]').setValue('')
    await wrapper.get('input[aria-label="Título"]').setValue('processo')
    expect(wrapper.findAll('.table-row')).toHaveLength(1)
    expect(wrapper.text()).toContain('Processo administrativo')

    await wrapper.get('input[aria-label="Título"]').setValue('')
    await wrapper.get('select[aria-label="Tipo"]').setValue('Processo')
    expect(wrapper.findAll('.table-row')).toHaveLength(1)
    expect(wrapper.text()).toContain('Processo administrativo')

    await wrapper.get('select[aria-label="Tipo"]').setValue('')
    await wrapper.get('select[aria-label="Status"]').setValue('ASSINADO')
    expect(wrapper.findAll('.table-row')).toHaveLength(1)
    expect(wrapper.text()).toContain('Relatório assinado')
  })

  it('mostra carregamento e estado vazio quando não há linhas', async () => {
    const { wrapper, contexto, store } = await montarPagina({
      storeOptions: {
        linhas: [],
        carregando: true,
      },
    })

    expect(wrapper.get('.q-table-stub').attributes('data-loading')).toBe('true')
    expect(wrapper.text()).toContain('Carregando...')

    store.carregandoPorContexto.value[contexto] = false
    await nextTick()

    expect(wrapper.get('.q-table-stub').attributes('data-loading')).toBe('false')
    expect(wrapper.text()).toContain('Nenhum item na área de trabalho.')
  })

  it('abre modais de ação por linha e respeita estados desabilitados e seleção em lote', async () => {
    const { wrapper, acoes } = await montarPagina()

    await findButtonByText(wrapper, 'Novo Documento').trigger('click')
    expect(wrapper.get('[data-testid="modal-novo-documento"]').attributes('data-open')).toBe('true')

    const botoesLinhaAssinada = getRowButtons(wrapper, 'doc-2')
    expect(botoesLinhaAssinada[0].attributes('disabled')).toBeDefined()
    expect(botoesLinhaAssinada[2].attributes('disabled')).toBeUndefined()

    await botoesLinhaAssinada[2].trigger('click')
    expect(acoes.abrirModalCancelarAssinatura).toHaveBeenCalledTimes(1)
    expect(wrapper.get('[data-testid="modal-cancelar-assinatura"]').attributes('data-open')).toBe('true')
    expect(wrapper.get('[data-testid="modal-cancelar-assinatura"]').attributes('data-documents-count')).toBe('1')

    const botoesLinhaAtiva = getRowButtons(wrapper, 'doc-1')
    await botoesLinhaAtiva[0].trigger('click')
    await botoesLinhaAtiva[1].trigger('click')
    await botoesLinhaAtiva[2].trigger('click')
    await botoesLinhaAtiva[3].trigger('click')

    expect(wrapper.get('[data-testid="modal-edicao"]').attributes('data-open')).toBe('true')
    expect(wrapper.get('[data-testid="modal-edicao"]').attributes('data-document-id')).toBe('doc-1')
    expect(wrapper.get('[data-testid="modal-tramitacao"]').attributes('data-open')).toBe('true')
    expect(wrapper.get('[data-testid="modal-tramitacao"]').attributes('data-document-id')).toBe('doc-1')
    expect(wrapper.get('[data-testid="modal-assinatura"]').attributes('data-open')).toBe('true')
    expect(wrapper.get('[data-testid="modal-assinatura"]').attributes('data-documents-count')).toBe('1')
    expect(wrapper.get('[data-testid="modal-arquivamento"]').attributes('data-open')).toBe('true')
    expect(wrapper.get('[data-testid="modal-arquivamento"]').attributes('data-documents-count')).toBe('1')

    await wrapper.get('input[aria-label="selecionar-doc-2"]').setValue(true)

    expect(wrapper.text()).toContain('1 item(ns) selecionado(s)')

    const botaoAssinarLote = findButtonByText(wrapper, 'Assinar')
    expect(botaoAssinarLote.attributes('disabled')).toBeDefined()

    await findButtonByText(wrapper, 'Tramitar').trigger('click')
    expect(acoes.tramitarEmLote).toHaveBeenCalledTimes(1)
  })

  it('recarrega ao trocar a unidade e limpa a seleção do novo contexto', async () => {
    const { wrapper, acoes, store } = await montarPagina()

    store.setUi('area-trabalho:1', { idsSelecionados: ['doc-1'] })
    await nextTick()

    await wrapper.setProps({
      unidadeId: '2',
      unidadeSigla: 'DGS',
      unidadeLabel: 'DGS - Diretoria de Gestão',
    })

    expect(acoes.carregarDocumentos).toHaveBeenCalledTimes(2)
    expect(store.getUi('area-trabalho:2').idsSelecionados).toEqual([])
  })
})
