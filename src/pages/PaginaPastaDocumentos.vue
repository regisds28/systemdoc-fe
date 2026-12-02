<template>
  <section class="documents-page">
    <q-card flat class="search-card">
      <q-card-section>
        <div class="section-title">{{ title }}</div>
        <div class="section-subtitle">{{ unidadeLabel }}</div>
      </q-card-section>

      <q-card-section class="search-grid">
        <q-input
          v-model="filtroProtocolo"
          outlined
          dense
          label="Protocolo"
          clearable
        />
        <q-input
          v-model="filtroTitulo"
          outlined
          dense
          label="Título"
          clearable
        />
      </q-card-section>
    </q-card>

    <q-card flat class="table-card">
      <q-card-section class="table-header">
        <div class="section-title">Documentos</div>
        <q-badge color="secondary">
          {{ linhasFiltradas.length }} item(ns)
        </q-badge>
      </q-card-section>

      <q-separator />

      <q-table
        flat
        :loading="carregando"
        :rows="linhasFiltradas"
        :columns="columns"
        row-key="documentoId"
        :pagination="{ rowsPerPage: 10 }"
        no-data-label="Nenhum documento encontrado."
      >
        <template v-if="props.tipoPasta === 'enviados'" #body-cell-unidadeTramitadora="props">
          <q-td :props="props">
            {{ props.value || 'Nao informado' }}
          </q-td>
        </template>

        <template v-if="props.tipoPasta === 'enviados'" #body-cell-tramitadoEm="props">
          <q-td :props="props">
            {{ formatDateTime(props.value) }}
          </q-td>
        </template>

        <template #body-cell-status="props">
          <q-td :props="props">
            <q-badge :color="getStatusColor(props.value)">
              {{ getStatusLabel(props.value) || props.value }}
            </q-badge>
          </q-td>
        </template>

        <template v-if="canReceberDocumentos" #body-cell-acoes="props">
          <q-td :props="props">
            <div class="action-cell">
              <q-btn
                flat dense round
                color="positive"
                icon="done"
                size="sm"
                :data-testid="`pasta-receber-${props.row.documentoId}`"
                :loading="idRecebendo === props.row.documentoId"
                @click="receberDocumentoSelecionado(props.row)"
              >
                <q-tooltip>Aceitar recebimento</q-tooltip>
              </q-btn>
              <q-btn
                flat dense round
                color="negative"
                icon="close"
                size="sm"
                :data-testid="`pasta-recusar-${props.row.documentoId}`"
                :loading="idRecusando === props.row.documentoId"
                @click="abrirRecusa(props.row)"
              >
                <q-tooltip>Recusar documento</q-tooltip>
              </q-btn>
            </div>
          </q-td>
        </template>
      </q-table>
    </q-card>

    <ModalRecusaDocumento
      v-model="modalRecusar"
      :document="documentoRecusa || undefined"
      :loading="idRecusando === documentoRecusa?.documentoId"
      @confirm="confirmarRecusa"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import ModalRecusaDocumento from '../components/ModalRecusaDocumento.vue'
import { useAcoesPastaDocumentos } from '../composables/useAcoesPastaDocumentos'
import {
  criarColunasPastaDocumentos,
  mapaCorStatusPasta,
  mapaLabelStatusPasta,
} from '../constants/pastaDocumentos'
import { usePastaDocumentosStore } from '../stores/pastaDocumentosStore'
import type { PayloadDocumentoRecebido } from '../types/actions'
import type { DocumentoPastaLinha, Unidade } from '../types/models'
import type { FiltrosDocumentoContexto } from '../stores/documentosContexto'
import type { PastaPageProps, PastaTipo } from '../types/navigation'
import type { TableColumn } from '../types/ui'

interface PastaProps {
  title: PastaPageProps['title'];
  unidadeLabel?: string;
  unidades?: Unidade[];
  unidadeId?: string | null;
  tipoPasta?: PastaTipo;
  recebido?: boolean;
  rows?: DocumentoPastaLinha[];
}

const route = useRoute()
const documentosStore = usePastaDocumentosStore()
const { linhasPorContexto, carregandoPorContexto } = storeToRefs(documentosStore)
const emit = defineEmits<{
  'documento-recebido': [payload: PayloadDocumentoRecebido];
}>()

const props = withDefaults(defineProps<PastaProps>(), {
  unidadeLabel: '',
  unidades: () => [],
  unidadeId: null,
  tipoPasta: 'documentos',
  rows: () => [],
})

const contexto = computed(() => `${String(route.name || props.tipoPasta)}:${props.unidadeId || 'sem-unidade'}`)
const filtros = computed<FiltrosDocumentoContexto>(() => documentosStore.getFiltros(contexto.value))
const linhasApi = computed<DocumentoPastaLinha[]>(() => linhasPorContexto.value[contexto.value] || [])
const carregando = computed<boolean>(() => carregandoPorContexto.value[contexto.value] || false)

const filtroProtocolo = computed({
  get: () => filtros.value.protocolo,
  set: (value: string | null) => documentosStore.setFiltros(contexto.value, { protocolo: value || '' }),
})

const filtroTitulo = computed({
  get: () => filtros.value.titulo,
  set: (value: string | null) => documentosStore.setFiltros(contexto.value, { titulo: value || '' }),
})

const columns = computed<TableColumn<DocumentoPastaLinha>[]>(() => (
  criarColunasPastaDocumentos(props.tipoPasta, props.recebido)
))
const mapaCorStatus = mapaCorStatusPasta
const mapaRotuloStatus = mapaLabelStatusPasta
const todasLinhas = computed<DocumentoPastaLinha[]>(() => (props.unidadeId ? linhasApi.value : props.rows))
const canReceberDocumentos = computed(() => props.tipoPasta === 'documentos' && props.recebido === false)

function getStatusColor(status: DocumentoPastaLinha['status']) {
  if (!status) {
    return 'grey-7'
  }

  return mapaCorStatus[status as keyof typeof mapaCorStatus] || 'grey-7'
}

function getStatusLabel(status: DocumentoPastaLinha['status']) {
  if (!status) {
    return ''
  }

  return mapaRotuloStatus[status as keyof typeof mapaRotuloStatus] || status
}

const linhasFiltradas = computed(() =>
  todasLinhas.value.filter((item) => {
    if (filtros.value.protocolo && !item.protocolo?.toLowerCase().includes(filtros.value.protocolo.toLowerCase())) return false
    if (filtros.value.titulo && !item.titulo?.toLowerCase().includes(filtros.value.titulo.toLowerCase())) return false
    return true
  }),
)

onMounted(() => carregarDocumentos())

watch(
  () => [props.unidadeId, props.tipoPasta, props.recebido],
  () => carregarDocumentos(),
)

function formatDateTime(value: string | null) {
  if (!value) return 'Nao informado'

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value))
}

const {
  idRecebendo,
  idRecusando,
  modalRecusar,
  documentoRecusa,
  carregarDocumentos,
  receberDocumentoSelecionado,
  abrirRecusa,
  confirmarRecusa,
} = useAcoesPastaDocumentos({
  props,
  contexto,
  documentosStore,
  emit,
})
</script>

<style scoped>
.documents-page {
  display: grid;
  gap: 16px;
  padding: 16px;
}

.search-card,
.table-card {
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(19, 41, 61, 0.08);
}

.search-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.section-title {
  font-size: 1rem;
  font-weight: 700;
  color: #13293d;
}

.section-subtitle {
  margin-top: 4px;
  color: #62717f;
  font-size: 0.9rem;
}

.action-cell {
  display: flex;
  justify-content: center;
  gap: 2px;
}

@media (max-width: 768px) {
  .search-grid {
    grid-template-columns: 1fr;
  }
}
</style>
