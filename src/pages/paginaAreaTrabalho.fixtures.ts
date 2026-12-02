import { ref, defineComponent, h, type PropType, type Ref } from 'vue'
import { vi } from 'vitest'
import type { RouteRecordRaw } from 'vue-router'

import type { FiltrosDocumentoContexto } from '../stores/documentosContexto'
import type { AreaTrabalhoUiContext } from '../stores/areaTrabalhoStore'
import type { DocumentoAreaTrabalhoLinha, Unidade } from '../types/models'

interface PaginaAreaTrabalhoProps {
  unidadeId?: string | null;
  unidadeSigla: string;
  unidadeLabel?: string;
  unidades?: Unidade[];
}

interface CreateStoreMockOptions {
  contexto?: string;
  linhas?: DocumentoAreaTrabalhoLinha[];
  carregando?: boolean;
  filtros?: Partial<FiltrosDocumentoContexto>;
  ui?: Partial<AreaTrabalhoUiContext>;
}

export interface AreaTrabalhoStoreMock {
  linhasPorContexto: Ref<Record<string, DocumentoAreaTrabalhoLinha[]>>;
  carregandoPorContexto: Ref<Record<string, boolean>>;
  filtrosPorContexto: Ref<Record<string, FiltrosDocumentoContexto>>;
  uiPorContexto: Ref<Record<string, AreaTrabalhoUiContext>>;
  getFiltros: (contexto: string) => FiltrosDocumentoContexto;
  setFiltros: (contexto: string, payload: Partial<FiltrosDocumentoContexto>) => void;
  getUi: (contexto: string) => AreaTrabalhoUiContext;
  setUi: (contexto: string, payload: Partial<AreaTrabalhoUiContext>) => void;
}

function criarFiltrosPadrao(): FiltrosDocumentoContexto {
  return {
    protocolo: '',
    titulo: '',
    tipo: null,
    status: null,
  }
}

function criarUiPadrao(): AreaTrabalhoUiContext {
  return {
    idsSelecionados: [],
    modalNovoDocumento: false,
    modalTramitar: false,
    modalAssinar: false,
    modalCancelarAssinatura: false,
    modalArquivar: false,
    modalEditar: false,
    idDocumentoTramitar: null,
    idsAssinando: [],
    idsCancelandoAssinatura: [],
    idsArquivando: [],
    idDocumentoEditando: null,
  }
}

export function criarDocumentoLinha(
  overrides: Partial<DocumentoAreaTrabalhoLinha> = {},
): DocumentoAreaTrabalhoLinha {
  return {
    origem: 'area-trabalho',
    documentoId: 'doc-1',
    protocolo: 'PROC-001',
    titulo: 'Minuta de ofício',
    tipo: 'Ofício',
    status: 'ATIVO',
    dataReferencia: null,
    ...overrides,
  } as DocumentoAreaTrabalhoLinha
}

export function criarLinhasPaginaAreaTrabalho(): DocumentoAreaTrabalhoLinha[] {
  return [
    criarDocumentoLinha({
      origem: 'detalhe',
      documentoId: 'doc-1',
      protocolo: 'PROC-001',
      titulo: 'Minuta de ofício',
      tipo: 'Ofício',
      status: 'ATIVO',
      conteudo: 'Conteúdo do documento',
      situacaoTramitacaoAtual: null,
      minuta: true,
      unidadeAtualId: '1',
      criadoEm: '2026-03-13T10:00:00Z',
    }),
    criarDocumentoLinha({
      documentoId: 'doc-2',
      protocolo: 'PROC-002',
      titulo: 'Relatório assinado',
      tipo: 'Relatório',
      status: 'ASSINADO',
    }),
    criarDocumentoLinha({
      documentoId: 'doc-3',
      protocolo: 'PROC-003',
      titulo: 'Processo administrativo',
      tipo: 'Processo',
      status: 'ATIVO',
    }),
    criarDocumentoLinha({
      documentoId: 'doc-4',
      protocolo: 'PROC-004',
      titulo: 'Documento arquivado',
      tipo: 'Memorando',
      status: 'ARQUIVADO',
    }),
  ]
}

export function criarPropsPaginaAreaTrabalho(
  overrides: Partial<PaginaAreaTrabalhoProps> = {},
): PaginaAreaTrabalhoProps {
  const unidades = [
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

  return {
    unidadeId: '1',
    unidadeSigla: 'DCO',
    unidadeLabel: 'DCO - Diretoria de Comunicação',
    unidades,
    ...overrides,
  }
}

export function criarStoreAreaTrabalhoMock({
  contexto = 'area-trabalho:1',
  linhas = criarLinhasPaginaAreaTrabalho(),
  carregando = false,
  filtros,
  ui,
}: CreateStoreMockOptions = {}): AreaTrabalhoStoreMock {
  const filtrosPorContexto = ref<Record<string, FiltrosDocumentoContexto>>({
    [contexto]: {
      ...criarFiltrosPadrao(),
      ...filtros,
    },
  })
  const uiPorContexto = ref<Record<string, AreaTrabalhoUiContext>>({
    [contexto]: {
      ...criarUiPadrao(),
      ...ui,
    },
  })

  function garantirFiltros(contextoAtual: string) {
    if (!filtrosPorContexto.value[contextoAtual]) {
      filtrosPorContexto.value[contextoAtual] = criarFiltrosPadrao()
    }

    return filtrosPorContexto.value[contextoAtual]
  }

  function garantirUi(contextoAtual: string) {
    if (!uiPorContexto.value[contextoAtual]) {
      uiPorContexto.value[contextoAtual] = criarUiPadrao()
    }

    return uiPorContexto.value[contextoAtual]
  }

  return {
    linhasPorContexto: ref({ [contexto]: linhas }),
    carregandoPorContexto: ref({ [contexto]: carregando }),
    filtrosPorContexto,
    uiPorContexto,
    getFiltros(contextoAtual: string) {
      return garantirFiltros(contextoAtual)
    },
    setFiltros(contextoAtual: string, payload: Partial<FiltrosDocumentoContexto>) {
      filtrosPorContexto.value[contextoAtual] = {
        ...garantirFiltros(contextoAtual),
        ...payload,
      }
    },
    getUi(contextoAtual: string) {
      return garantirUi(contextoAtual)
    },
    setUi(contextoAtual: string, payload: Partial<AreaTrabalhoUiContext>) {
      uiPorContexto.value[contextoAtual] = {
        ...garantirUi(contextoAtual),
        ...payload,
      }
    },
  }
}

type UseAcoesAreaTrabalhoOptions = {
  contexto: { value: string };
  documentosStore: AreaTrabalhoStoreMock;
}

export function criarAcoesAreaTrabalhoController() {
  const criarNovoDocumento = vi.fn(async () => {})
  const abrirDocumento = vi.fn(async (row: DocumentoAreaTrabalhoLinha, options: UseAcoesAreaTrabalhoOptions) => {
    options.documentosStore.setUi(options.contexto.value, {
      modalEditar: true,
      idDocumentoEditando: row.documentoId,
    })
  })
  const confirmarEdicao = vi.fn(async () => {})
  const tramitarDocumento = vi.fn((row: DocumentoAreaTrabalhoLinha, options: UseAcoesAreaTrabalhoOptions) => {
    options.documentosStore.setUi(options.contexto.value, {
      modalTramitar: true,
      idDocumentoTramitar: row.documentoId,
    })
  })
  const abrirModalAssinatura = vi.fn((items: DocumentoAreaTrabalhoLinha[], options: UseAcoesAreaTrabalhoOptions) => {
    options.documentosStore.setUi(options.contexto.value, {
      modalAssinar: true,
      idsAssinando: items.map((item) => item.documentoId),
    })
  })
  const abrirModalCancelarAssinatura = vi.fn((items: DocumentoAreaTrabalhoLinha[], options: UseAcoesAreaTrabalhoOptions) => {
    options.documentosStore.setUi(options.contexto.value, {
      modalCancelarAssinatura: true,
      idsCancelandoAssinatura: items.map((item) => item.documentoId),
    })
  })
  const abrirModalArquivamento = vi.fn((items: DocumentoAreaTrabalhoLinha[], options: UseAcoesAreaTrabalhoOptions) => {
    options.documentosStore.setUi(options.contexto.value, {
      modalArquivar: true,
      idsArquivando: items.map((item) => item.documentoId),
    })
  })
  const confirmarTramitacao = vi.fn(async () => {})
  const confirmarAssinatura = vi.fn(async () => {})
  const confirmarCancelamentoAssinatura = vi.fn(async () => {})
  const tramitarEmLote = vi.fn(() => {})
  const assinarEmLote = vi.fn(() => {})
  const arquivarEmLote = vi.fn(() => {})
  const cancelarAssinaturaEmLote = vi.fn(() => {})
  const confirmarArquivamento = vi.fn(async () => {})
  const carregarDocumentos = vi.fn(async () => {})

  return {
    criarNovoDocumento,
    abrirDocumento,
    confirmarEdicao,
    tramitarDocumento,
    abrirModalAssinatura,
    abrirModalCancelarAssinatura,
    abrirModalArquivamento,
    confirmarTramitacao,
    confirmarAssinatura,
    confirmarCancelamentoAssinatura,
    tramitarEmLote,
    assinarEmLote,
    cancelarAssinaturaEmLote,
    arquivarEmLote,
    confirmarArquivamento,
    carregarDocumentos,
    construirRetorno(options: UseAcoesAreaTrabalhoOptions) {
      return {
        criandoDocumento: ref(false),
        tramitando: ref(false),
        assinando: ref(false),
        cancelandoAssinatura: ref(false),
        arquivando: ref(false),
        editando: ref(false),
        assinaturaObservacao: ref(''),
        carregarDocumentos,
        criarNovoDocumento,
        abrirDocumento: (row: DocumentoAreaTrabalhoLinha) => abrirDocumento(row, options),
        confirmarEdicao,
        tramitarDocumento: (row: DocumentoAreaTrabalhoLinha) => tramitarDocumento(row, options),
        abrirModalAssinatura: (items: DocumentoAreaTrabalhoLinha[]) => abrirModalAssinatura(items, options),
        abrirModalCancelarAssinatura: (items: DocumentoAreaTrabalhoLinha[]) => abrirModalCancelarAssinatura(items, options),
        abrirModalArquivamento: (items: DocumentoAreaTrabalhoLinha[]) => abrirModalArquivamento(items, options),
        confirmarTramitacao,
        confirmarAssinatura,
        confirmarCancelamentoAssinatura,
        tramitarEmLote,
        assinarEmLote,
        arquivarEmLote,
        confirmarArquivamento,
      }
    },
  }
}

export function criarRotasPaginaAreaTrabalho(): RouteRecordRaw[] {
  return [
    {
      path: '/unidades/:unidadeId/area-trabalho',
      name: 'area-trabalho',
      component: defineComponent({
        name: 'RouteStub',
        template: '<div />',
      }),
    },
  ]
}

export const QInputStub = defineComponent({
  name: 'QInputStub',
  props: {
    modelValue: {
      type: String,
      default: '',
    },
    label: {
      type: String,
      default: '',
    },
  },
  emits: ['update:modelValue'],
  template: `
    <label>
      <span>{{ label }}</span>
      <input
        :aria-label="label"
        :value="modelValue"
        @input="$emit('update:modelValue', $event.target.value)"
      />
    </label>
  `,
})

export const QSelectStub = defineComponent({
  name: 'QSelectStub',
  props: {
    modelValue: {
      type: [String, Number, null] as unknown as PropType<string | number | null>,
      default: null,
    },
    label: {
      type: String,
      default: '',
    },
    options: {
      type: Array as PropType<Array<{ label: string; value: string | number }>>,
      default: () => [],
    },
  },
  emits: ['update:modelValue'],
  template: `
    <label>
      <span>{{ label }}</span>
      <select
        :aria-label="label"
        :value="modelValue ?? ''"
        @change="$emit('update:modelValue', $event.target.value || null)"
      >
        <option value="">Todos</option>
        <option
          v-for="option in options"
          :key="String(option.value)"
          :value="option.value"
        >
          {{ option.label }}
        </option>
      </select>
    </label>
  `,
})

export const QTdStub = defineComponent({
  name: 'QTdStub',
  template: '<div class="q-td-stub"><slot /></div>',
})

export const QTableStub = defineComponent({
  name: 'QTableStub',
  props: {
    rows: {
      type: Array as PropType<Array<Record<string, unknown>>>,
      default: () => [],
    },
    selected: {
      type: Array as PropType<Array<Record<string, unknown>>>,
      default: () => [],
    },
    rowKey: {
      type: String,
      default: 'id',
    },
    loading: {
      type: Boolean,
      default: false,
    },
    noDataLabel: {
      type: String,
      default: 'Sem dados',
    },
  },
  emits: ['update:selected'],
  methods: {
    alternarSelecao(row: Record<string, unknown>, marcado: boolean) {
      const chave = String(row[this.rowKey])
      const selecionados = this.selected.filter((item) => String(item[this.rowKey]) !== chave)

      if (marcado) {
        selecionados.push(row)
      }

      this.$emit('update:selected', selecionados)
    },
  },
  template: `
    <div class="q-table-stub" :data-loading="String(loading)">
      <div v-if="loading">Carregando...</div>
      <div v-else-if="rows.length === 0">{{ noDataLabel }}</div>
      <div
        v-for="row in rows"
        v-else
        :key="String(row[rowKey])"
        class="table-row"
        :data-row-id="String(row[rowKey])"
      >
        <input
          type="checkbox"
          class="row-selector"
          :aria-label="'selecionar-' + String(row[rowKey])"
          :checked="selected.some((item) => String(item[rowKey]) === String(row[rowKey]))"
          @change="alternarSelecao(row, $event.target.checked)"
        />
        <div class="cell-protocolo">{{ row.protocolo }}</div>
        <div class="cell-titulo">{{ row.titulo }}</div>
        <slot name="body-cell-tipo" :row="row" :value="row.tipo" />
        <slot name="body-cell-status" :row="row" :value="row.status" />
        <slot name="body-cell-acoes" :row="row" />
      </div>
    </div>
  `,
})

export function criarModalStub(nome: string, testId: string) {
  return defineComponent({
    name: nome,
    props: {
      modelValue: {
        type: Boolean,
        default: false,
      },
      document: {
        type: Object as PropType<{ documentoId?: string } | null>,
        default: null,
      },
      documents: {
        type: Array as PropType<Array<{ documentoId?: string }>>,
        default: () => [],
      },
      unidadeLabel: {
        type: String,
        default: '',
      },
      origemLabel: {
        type: String,
        default: '',
      },
    },
    setup(props) {
      return () => h('div', {
        'data-testid': testId,
        'data-open': String(props.modelValue),
        'data-document-id': props.document?.documentoId || '',
        'data-documents-count': String(props.documents.length),
        'data-unidade-label': props.unidadeLabel || props.origemLabel || '',
      })
    },
  })
}
