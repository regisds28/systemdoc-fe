import { computed, defineComponent, h, ref, type PropType } from 'vue'
import { useRoute } from 'vue-router'
import { vi } from 'vitest'

import type { BreadcrumbItem } from '../types/ui'
import type { Unidade } from '../types/models'
import type { RouteRecordRaw } from 'vue-router'

export function criarUnidades(): Unidade[] {
  return [
    {
      id: '1',
      sigla: 'DCO',
      nome: 'Diretoria de Comunicação',
      ativa: true,
      criadaEm: null,
    },
    {
      id: '2',
      sigla: 'DGS',
      nome: 'Diretoria de Gestão',
      ativa: true,
      criadaEm: null,
    },
  ]
}

export function criarBreadcrumbs(): BreadcrumbItem[] {
  return [
    { label: 'Painel', icon: 'dashboard' },
    { label: 'Área de Trabalho', icon: 'folder' },
  ]
}

export function criarInterfaceStoreMock() {
  return {
    breadcrumbs: ref(criarBreadcrumbs()),
  }
}

export function criarUnidadesStoreMock(unidades = criarUnidades()) {
  return {
    carregando: ref(false),
    salvando: ref(false),
    lista: ref(unidades),
    selecionadaId: ref('1'),
    selecionadaSigla: ref('DCO'),
    criarUnidade: vi.fn(),
  }
}

export function criarLayoutRoutes(): RouteRecordRaw[] {
  const DummyRouteComponent = defineComponent({
    name: 'DummyRouteComponent',
    template: '<div />',
  })

  return [
    {
      path: '/painel',
      name: 'painel',
      component: DummyRouteComponent,
    },
    {
      path: '/unidades',
      name: 'unidades',
      component: DummyRouteComponent,
    },
    {
      path: '/unidades/:unidadeId/area-trabalho',
      name: 'area-trabalho',
      component: DummyRouteComponent,
    },
    {
      path: '/unidades/:unidadeId/enviados',
      name: 'enviados',
      component: DummyRouteComponent,
    },
  ]
}

export const TestPageStub = defineComponent({
  name: 'TestPageStub',
  props: {
    unidadeId: {
      type: String,
      default: '',
    },
    unidadeLabel: {
      type: String,
      default: '',
    },
    unidadeSigla: {
      type: String,
      default: '',
    },
    pastaAtual: {
      type: String,
      default: '',
    },
    title: {
      type: String,
      default: '',
    },
    tipoPasta: {
      type: String,
      default: '',
    },
    recebido: {
      type: Boolean as PropType<boolean | undefined>,
      default: undefined,
    },
    loading: {
      type: Boolean,
      default: false,
    },
    saving: {
      type: Boolean,
      default: false,
    },
    unidades: {
      type: Array as PropType<Unidade[]>,
      default: () => [],
    },
    criarUnidadeAcao: {
      type: Function as unknown as PropType<((payload: { sigla: string; nome: string }) => Promise<unknown>) | null>,
      default: null,
    },
  },
  emits: ['selecionar-visao', 'selecionar-unidade', 'documento-recebido'],
  setup(props, { emit }) {
    const route = useRoute()
    const erroCriacao = ref('')

    async function acionarCriacaoUnidade() {
      erroCriacao.value = ''

      if (!props.criarUnidadeAcao) {
        return
      }

      try {
        await props.criarUnidadeAcao({
          sigla: 'NOVA',
          nome: 'Nova Unidade',
        })
      } catch {
        erroCriacao.value = 'erro'
      }
    }

    return () => h('section', { 'data-testid': 'page-stub' }, [
      h('div', { 'data-testid': 'route-name' }, String(route.name || '')),
      h('div', { 'data-testid': 'prop-unidade-id' }, props.unidadeId || ''),
      h('div', { 'data-testid': 'prop-unidade-label' }, props.unidadeLabel || ''),
      h('div', { 'data-testid': 'prop-unidade-sigla' }, props.unidadeSigla || ''),
      h('div', { 'data-testid': 'prop-pasta-atual' }, props.pastaAtual || ''),
      h('div', { 'data-testid': 'prop-title' }, props.title || ''),
      h('div', { 'data-testid': 'prop-tipo-pasta' }, props.tipoPasta || ''),
      h('div', { 'data-testid': 'prop-recebido' }, String(props.recebido)),
      h('div', { 'data-testid': 'prop-loading' }, String(props.loading)),
      h('div', { 'data-testid': 'prop-saving' }, String(props.saving)),
      h('div', { 'data-testid': 'prop-unidades-count' }, String(props.unidades.length)),
      h('div', { 'data-testid': 'create-unit-error' }, erroCriacao.value),
      h('button', {
        type: 'button',
        onClick: () => emit('selecionar-visao', 'enviados'),
      }, 'emitir-visao-enviados'),
      h('button', {
        type: 'button',
        onClick: () => emit('selecionar-unidade', {
          unidadeId: '2',
          unidadeSigla: 'DGS',
        }),
      }, 'emitir-selecao-unidade'),
      h('button', {
        type: 'button',
        onClick: () => emit('documento-recebido', {
          documentoId: 'doc-1',
          unidadeId: '1',
          unidadeLabel: 'DCO',
        }),
      }, 'emitir-documento-recebido'),
      h('button', {
        type: 'button',
        onClick: acionarCriacaoUnidade,
      }, 'criar-unidade'),
    ])
  },
})

const routeComponentMap = {
  painel: TestPageStub,
  unidades: TestPageStub,
  'area-trabalho': TestPageStub,
  enviados: TestPageStub,
} as const

export const RouterViewStub = defineComponent({
  name: 'RouterViewStub',
  setup(_, { slots }) {
    const route = useRoute()
    const Component = computed(() => {
      const routeName = typeof route.name === 'string' ? route.name : 'painel'
      return routeComponentMap[routeName as keyof typeof routeComponentMap] || TestPageStub
    })

    return () => slots.default?.({ Component: Component.value }) ?? null
  },
})

export const BarraContextoStub = defineComponent({
  name: 'BarraContextoStub',
  props: {
    dark: {
      type: Boolean,
      default: false,
    },
    breadcrumbs: {
      type: Array as PropType<BreadcrumbItem[]>,
      default: () => [],
    },
  },
  emits: ['selecionar-visao'],
  setup(props, { emit }) {
    return () => h('div', { 'data-testid': 'barra-contexto', 'data-dark': String(props.dark) }, [
      h('div', { 'data-testid': 'breadcrumbs' }, props.breadcrumbs.map((item) => item.label).join(' > ')),
      h('button', {
        type: 'button',
        onClick: () => emit('selecionar-visao', 'dashboard'),
      }, 'toolbar-dashboard'),
      h('button', {
        type: 'button',
        onClick: () => emit('selecionar-visao', 'unidades'),
      }, 'toolbar-unidades'),
    ])
  },
})
