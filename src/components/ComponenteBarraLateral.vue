<template>
  <aside :class="['sidebar', { 'sidebar-closed': !aberta, 'sidebar-dark': dark }]">
    <div class="q-pa-md q-gutter-sm">
      <q-input ref="campoFiltroRef" v-model="filtro" filled label="Filtro">
        <template #append>
          <q-icon v-if="filtro !== ''" name="clear" class="cursor-pointer" @click="limparFiltro" />
        </template>
      </q-input>

      <q-tree
        :nodes="arvoreSimples"
        node-key="id"
        :filter="filtro"
        v-model:expanded="chavesExpandidas"
      >
        <template #default-header="prop">
          <div
            :class="['row', 'items-center', 'sidebar-node', { 'sidebar-node-active': prop.node.id === idNoAtivo }]"
            :data-testid="`sidebar-node-${prop.node.id}`"
            @click.stop="selecionarNo(prop.node)"
          >
            <q-icon
              v-if="prop.node.icon"
              :name="prop.node.icon"
              :style="{ color: prop.node.iconColor || 'inherit' }"
              size="20px"
              class="q-mr-sm"
            />
            <span>{{ prop.node.label }}</span>
          </div>
        </template>
      </q-tree>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { unidadeScopedNavigationItems } from '../router/navigation.config'
import type { PayloadSelecaoContexto } from '../types/actions'
import type { ComponenteBarraLateralProps } from '../types/componentContracts'

interface PastaNavegacaoSidebar {
  id: string;
  label: string;
  icon: string;
  iconColor: string;
  visao: PayloadSelecaoContexto['visao'];
}

interface NoUnidadeSidebar {
  id: string;
  label: string;
  kind: 'unidade';
  unidadeId: string;
  unidadeSigla: string;
  children: NoPastaSidebar[];
}

interface NoPastaSidebar extends PastaNavegacaoSidebar {
  kind: 'pasta';
  unidadeId: string;
  unidadeSigla: string;
}

interface NoGrupoSidebar {
  id: string;
  label: string;
  children: NoUnidadeSidebar[];
}

type NoSidebar = NoGrupoSidebar | NoUnidadeSidebar | NoPastaSidebar

const props = withDefaults(defineProps<ComponenteBarraLateralProps>(), {
  aberta: true,
  dark: false,
  unidades: () => [],
  idUnidadeSelecionada: null,
  visaoAtual: '',
})

const emit = defineEmits<{
  'selecionar-contexto': [payload: PayloadSelecaoContexto];
}>()

const filtro = ref('')
const campoFiltroRef = ref<{ focus: () => void } | null>(null)
const chavesExpandidas = ref(['camara-dos-deputados'])

const pastas = unidadeScopedNavigationItems.map<PastaNavegacaoSidebar>((item) => ({
  id: item.visao,
  label: item.label,
  icon: item.sidebar?.icon || 'folder',
  iconColor: item.sidebar?.iconColor || 'inherit',
  visao: item.visao,
}))

const arvoreSimples = computed<NoGrupoSidebar[]>(() => [
  {
    id: 'camara-dos-deputados',
    label: 'Câmara dos Deputados',
    children: props.unidades.map((unidade) => ({
      id: `unidade-${unidade.id}`,
      label: unidade.sigla,
      kind: 'unidade',
      unidadeId: unidade.id,
      unidadeSigla: unidade.sigla,
      children: pastas.map((pasta) => ({
        ...pasta,
        id: `unidade-${unidade.id}-${pasta.id}`,
        kind: 'pasta',
        unidadeId: unidade.id,
        unidadeSigla: unidade.sigla,
      })),
    })),
  },
])

const idNoAtivo = computed(() => {
  if (!props.idUnidadeSelecionada || !props.visaoAtual) {
    return null
  }

  return `unidade-${props.idUnidadeSelecionada}-${props.visaoAtual}`
})

watch(() => props.idUnidadeSelecionada, (id) => {
  if (!id) {
    return
  }

  const chaveUnidade = `unidade-${id}`
  const chaves = new Set(chavesExpandidas.value)
  chaves.add('camara-dos-deputados')
  chaves.add(chaveUnidade)
  chavesExpandidas.value = [...chaves]
}, { immediate: true })

function selecionarNo(node: NoSidebar) {
  if ('children' in node && node.children.length > 0) {
    const chaves = new Set(chavesExpandidas.value)
    if (chaves.has(node.id)) {
      chaves.delete(node.id)
    } else {
      chaves.add(node.id)
    }
    chavesExpandidas.value = [...chaves]
  }

  if ('kind' in node && node.kind === 'pasta') {
    emit('selecionar-contexto', {
      unidadeId: node.unidadeId,
      unidadeSigla: node.unidadeSigla,
      visao: node.visao,
    })
  }
}

function limparFiltro() {
  filtro.value = ''
  campoFiltroRef.value?.focus()
}
</script>

<style scoped>
.sidebar {
  position: fixed;
  top: 92px;
  bottom: 56px;
  left: 0;
  width: 320px;
  padding: 16px 12px;
  background: rgba(243, 240, 234, 0.92);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-right: 1px solid rgba(19, 41, 61, 0.12);
  box-shadow: 2px 0 6px rgba(0, 0, 0, 0.03);
  z-index: 90;
  overflow-y: auto;
  transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1),
              opacity 0.3s ease;
  transform: translateX(0);
  opacity: 1;
}

.sidebar-closed {
  transform: translateX(-100%);
  opacity: 0;
  pointer-events: none;
}

.sidebar-dark {
  background: rgba(22, 33, 46, 0.95);
  border-right-color: rgba(255, 255, 255, 0.08);
  color: #edf4f6;
}

.sidebar-dark :deep(.q-tree__node-header-content),
.sidebar-dark :deep(.q-tree__node-header),
.sidebar-dark :deep(.q-item__label),
.sidebar-dark :deep(.q-tree) {
  color: #edf4f6;
}

.sidebar-dark :deep(.q-tree__arrow) {
  color: rgba(255, 255, 255, 0.5);
}

.sidebar-dark :deep(.q-field__control) {
  background: rgba(255, 255, 255, 0.08);
  color: #edf4f6;
}

.sidebar-dark :deep(.q-field__label),
.sidebar-dark :deep(.q-field__native) {
  color: rgba(255, 255, 255, 0.7);
}

.sidebar-node {
  cursor: pointer;
  padding: 4px 10px;
  border-radius: 6px;
  border-left: 3px solid transparent;
  transition: background 0.2s ease,
              border-color 0.25s ease,
              transform 0.15s ease;
}

.sidebar-node:hover {
  background: rgba(27, 153, 139, 0.08);
  transform: translateX(2px);
}

.sidebar-node-active {
  background: rgba(27, 153, 139, 0.14);
  border-left-color: #1b998b;
  font-weight: 600;
}

.sidebar-node-active:hover {
  background: rgba(27, 153, 139, 0.18);
}

.sidebar-dark .sidebar-node:hover {
  background: rgba(27, 153, 139, 0.15);
}

.sidebar-dark .sidebar-node-active {
  background: rgba(27, 153, 139, 0.22);
  border-left-color: #1b998b;
}

.sidebar-dark .sidebar-node-active:hover {
  background: rgba(27, 153, 139, 0.28);
}
</style>
