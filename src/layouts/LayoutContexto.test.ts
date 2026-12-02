import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { flushPromises } from '@vue/test-utils'

const layoutMocks = vi.hoisted(() => ({
  interfaceStore: null as unknown,
  unidadesStore: null as unknown,
  quasar: {
    notify: vi.fn(),
  },
  getErrorMessage: vi.fn(),
}))

vi.mock('pinia', async (importOriginal) => {
  const actual = await importOriginal<typeof import('pinia')>()

  return {
    ...actual,
    storeToRefs: (store: Record<string, unknown>) => store,
  }
})

vi.mock('quasar', async (importOriginal) => {
  const actual = await importOriginal<typeof import('quasar')>()

  return {
    ...actual,
    useQuasar: () => layoutMocks.quasar,
  }
})

vi.mock('../stores/interfaceStore', () => ({
  useInterfaceStore: () => layoutMocks.interfaceStore,
}))

vi.mock('../stores/unidadesStore', () => ({
  useUnidadesStore: () => layoutMocks.unidadesStore,
}))

vi.mock('../services/api/error', () => ({
  getErrorMessage: (...args: unknown[]) => layoutMocks.getErrorMessage(...args),
}))

import LayoutContexto from './LayoutContexto.vue'
import { mountWithApp, createTestRouter } from '../test/mountWithApp'
import {
  BarraContextoStub,
  RouterViewStub,
  criarBreadcrumbs,
  criarInterfaceStoreMock,
  criarLayoutRoutes,
  criarUnidades,
  criarUnidadesStoreMock,
} from './layoutContexto.fixtures'

function findButtonByText(wrapper: { findAll: (selector: string) => Array<{ text: () => string; trigger: (event: string) => Promise<void> }> }, label: string) {
  const button = wrapper.findAll('button').find((item) => item.text().includes(label))
  if (!button) {
    throw new Error(`Botão "${label}" não encontrado.`)
  }

  return button
}

async function montarLayout(initialRoute: string) {
  const interfaceStore = criarInterfaceStoreMock()
  const unidadesStore = criarUnidadesStoreMock()
  const router = createTestRouter(criarLayoutRoutes())

  layoutMocks.interfaceStore = interfaceStore
  layoutMocks.unidadesStore = unidadesStore
  layoutMocks.getErrorMessage.mockReset()
  layoutMocks.quasar.notify.mockReset()

  const wrapper = await mountWithApp(LayoutContexto, {
    router,
    initialRoute,
    props: {
      barraLateralAberta: true,
      dark: true,
    },
    global: {
      stubs: {
        BarraContexto: BarraContextoStub,
        RouterView: RouterViewStub,
      },
    },
  })

  return {
    wrapper,
    router,
    interfaceStore,
    unidadesStore,
  }
}

describe('LayoutContexto', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('injeta breadcrumbs e pageProps corretos para a área de trabalho', async () => {
    const { wrapper } = await montarLayout('/unidades/1/area-trabalho')

    expect(wrapper.classes()).toContain('page-dark')
    expect(wrapper.get('[data-testid="barra-contexto"]').attributes('data-dark')).toBe('true')
    expect(wrapper.get('[data-testid="breadcrumbs"]').text()).toBe(
      criarBreadcrumbs().map((item) => item.label).join(' > '),
    )

    expect(wrapper.get('[data-testid="route-name"]').text()).toBe('area-trabalho')
    expect(wrapper.get('[data-testid="prop-unidade-id"]').text()).toBe('1')
    expect(wrapper.get('[data-testid="prop-unidade-label"]').text()).toBe('DCO')
    expect(wrapper.get('[data-testid="prop-unidade-sigla"]').text()).toBe('DCO')
    expect(wrapper.get('[data-testid="prop-unidades-count"]').text()).toBe(
      String(criarUnidades().length),
    )
  })

  it('navega por visão na toolbar e atualiza pageProps conforme a rota', async () => {
    const { wrapper, router } = await montarLayout('/unidades/1/area-trabalho')

    await findButtonByText(wrapper, 'toolbar-unidades').trigger('click')
    await flushPromises()
    await nextTick()

    expect(router.currentRoute.value.name).toBe('unidades')
    expect(router.currentRoute.value.fullPath).toBe('/unidades')
    expect(wrapper.get('[data-testid="prop-loading"]').text()).toBe('false')
    expect(wrapper.get('[data-testid="prop-saving"]').text()).toBe('false')

    await router.push('/unidades/1/enviados')
    await flushPromises()
    await nextTick()

    expect(router.currentRoute.value.name).toBe('enviados')
    expect(wrapper.get('[data-testid="prop-title"]').text()).toBe('Enviados')
    expect(wrapper.get('[data-testid="prop-tipo-pasta"]').text()).toBe('enviados')
    expect(wrapper.get('[data-testid="prop-recebido"]').text()).toBe('true')

    await findButtonByText(wrapper, 'toolbar-dashboard').trigger('click')
    await flushPromises()
    await nextTick()

    expect(router.currentRoute.value.name).toBe('painel')
    expect(router.currentRoute.value.fullPath).toBe('/painel')
    expect(wrapper.get('[data-testid="prop-pasta-atual"]').text()).toBe('Dashboard')
  })

  it('propaga eventos da página para o consumidor do layout', async () => {
    const { wrapper } = await montarLayout('/unidades/1/area-trabalho')

    await findButtonByText(wrapper, 'emitir-selecao-unidade').trigger('click')
    await findButtonByText(wrapper, 'emitir-documento-recebido').trigger('click')

    expect(wrapper.emitted('selecionar-unidade')).toEqual([
      [
        {
          unidadeId: '2',
          unidadeSigla: 'DGS',
        },
      ],
    ])
    expect(wrapper.emitted('documento-recebido')).toEqual([
      [
        {
          documentoId: 'doc-1',
          unidadeId: '1',
          unidadeLabel: 'DCO',
        },
      ],
    ])
  })

  it('cria unidade com notificação de sucesso na visão de unidades', async () => {
    const { wrapper, unidadesStore } = await montarLayout('/unidades')

    const novaUnidade = {
      id: '3',
      sigla: 'NOVA',
      nome: 'Nova Unidade',
      ativa: true,
      criadaEm: null,
    }

    unidadesStore.criarUnidade.mockResolvedValue(novaUnidade)

    await findButtonByText(wrapper, 'criar-unidade').trigger('click')

    expect(unidadesStore.criarUnidade).toHaveBeenCalledWith({
      sigla: 'NOVA',
      nome: 'Nova Unidade',
    })
    expect(layoutMocks.quasar.notify).toHaveBeenCalledWith({
      type: 'positive',
      message: 'Unidade cadastrada com sucesso.',
      position: 'top-right',
    })
    expect(wrapper.get('[data-testid="prop-loading"]').text()).toBe('false')
    expect(wrapper.get('[data-testid="prop-saving"]').text()).toBe('false')
  })

  it('notifica erro de criação de unidade usando fallback tratado', async () => {
    const { wrapper, unidadesStore } = await montarLayout('/unidades')
    const erro = new Error('falha backend')

    unidadesStore.criarUnidade.mockRejectedValue(erro)
    layoutMocks.getErrorMessage.mockReturnValue('Erro tratado')

    await findButtonByText(wrapper, 'criar-unidade').trigger('click')

    expect(layoutMocks.getErrorMessage).toHaveBeenCalled()
    expect(layoutMocks.quasar.notify).toHaveBeenCalledWith({
      type: 'negative',
      message: 'Erro tratado',
      position: 'top-right',
    })
    expect(wrapper.get('[data-testid="create-unit-error"]').text()).toBe('erro')
  })
})
