<template>
  <section class="pagina-area-trabalho">

    <q-card flat class="cabecalho-area-trabalho">
      <q-card-section>
        <div class="titulo-area-trabalho">
          <div>
            <div class="section-title">Área de Trabalho</div>
            <div class="section-subtitle">{{ unidadeLabel }}</div>
          </div>
          <q-btn
            color="secondary"
            icon="add"
            no-caps
            label="Novo Documento"
            data-testid="area-trabalho-novo-documento"
            @click="modalNovoDocumento = true"
          />
        </div>
      </q-card-section>
    </q-card>

    <div class="summary-cards">
      <q-card flat class="summary-card">
        <q-card-section class="summary-body">
          <q-icon name="description" size="28px" color="info" />
          <div class="summary-info">
            <div class="summary-value">{{ minutas.length }}</div>
            <div class="summary-label">Minutas</div>
          </div>
        </q-card-section>
      </q-card>

      <q-card flat class="summary-card">
        <q-card-section class="summary-body">
          <q-icon name="folder_open" size="28px" color="secondary" />
          <div class="summary-info">
            <div class="summary-value">{{ documentos.length }}</div>
            <div class="summary-label">Documentos</div>
          </div>
        </q-card-section>
      </q-card>

      <q-card flat class="summary-card">
        <q-card-section class="summary-body">
          <q-icon name="account_tree" size="28px" color="warning" />
          <div class="summary-info">
            <div class="summary-value">{{ processos.length }}</div>
            <div class="summary-label">Processos</div>
          </div>
        </q-card-section>
      </q-card>
    </div>

    <q-card flat class="filter-card">
      <q-card-section class="filter-grid">
        <q-input v-model="filtroProtocolo" outlined dense label="Protocolo" clearable />
        <q-input v-model="filtroTitulo" outlined dense label="Título" clearable />
        <q-select
          v-model="filtroTipo"
          outlined
          dense
          label="Tipo"
          :options="tipoOptions"
          clearable
          emit-value
          map-options
        />
        <q-select
          v-model="filtroStatus"
          outlined
          dense
          label="Status"
          :options="statusOptions"
          clearable
          emit-value
          map-options
        />
      </q-card-section>
    </q-card>

    <q-card flat class="table-card">
      <q-card-section class="table-header">
        <div class="section-title">
          Itens na Área de Trabalho
          <q-badge color="secondary" class="q-ml-sm">{{ linhasFiltradas.length }}</q-badge>
        </div>
      </q-card-section>

      <q-separator />

      <q-table
        flat
        :loading="carregando"
        :rows="linhasFiltradas"
        :columns="columns"
        row-key="documentoId"
        :pagination="{ rowsPerPage: 10 }"
        selection="multiple"
        v-model:selected="selecionados"
        no-data-label="Nenhum item na área de trabalho."
      >
        <template #body-cell-tipo="props">
          <q-td :props="props">
            <q-chip
              dense
              :icon="getTipoIcon(props.value)"
              :color="getTipoColor(props.value)"
              text-color="white"
              size="sm"
            >
              {{ props.value }}
            </q-chip>
          </q-td>
        </template>

        <template #body-cell-status="props">
          <q-td :props="props">
            <q-badge :color="getStatusColor(props.value)">
              {{ getStatusLabel(props.value) || props.value }}
            </q-badge>
          </q-td>
        </template>

        <template #body-cell-acoes="props">
          <q-td :props="props">
            <div class="action-cell">
              <q-btn
                flat dense round size="sm"
                icon="edit"
                color="info"
                :data-testid="`area-trabalho-editar-${props.row.documentoId}`"
                :disable="!canEditar(props.row)"
                @click="abrirDocumento(props.row)"
              >
                <q-tooltip>
                  {{ getEditarTooltip(props.row) }}
                </q-tooltip>
              </q-btn>
              <q-btn
                flat dense round size="sm"
                icon="swap_horiz"
                color="warning"
                :data-testid="`area-trabalho-tramitar-${props.row.documentoId}`"
                :disable="!canTramitar(props.row)"
                @click="tramitarDocumento(props.row)"
              >
                <q-tooltip>
                  {{ canTramitar(props.row) ? 'Tramitar' : 'Documento pendente de recebimento' }}
                </q-tooltip>
              </q-btn>
              <q-btn
                flat dense round size="sm"
                icon="draw"
                :color="getAssinarColor(props.row)"
                :data-testid="`area-trabalho-assinar-${props.row.documentoId}`"
                :disable="!canAssinar(props.row) && !canCancelarAssinatura(props.row)"
                @click="onClickAssinar(props.row)"
              >
                <q-tooltip>
                  {{ getAssinarTooltip(props.row) }}
                </q-tooltip>
              </q-btn>
              <q-btn
                flat dense round size="sm"
                icon="archive"
                color="grey-7"
                :data-testid="`area-trabalho-arquivar-${props.row.documentoId}`"
                :disable="!canArquivar(props.row)"
                @click="abrirModalArquivamento([props.row])"
              >
                <q-tooltip>
                  {{ getArquivarTooltip(props.row) }}
                </q-tooltip>
              </q-btn>
            </div>
          </q-td>
        </template>
      </q-table>

      <q-card-section v-if="selecionados.length > 0" class="batch-actions">
        <span class="batch-text">{{ selecionados.length }} item(ns) selecionado(s)</span>
        <div class="batch-btns">
          <q-btn flat no-caps size="sm" icon="swap_horiz" label="Tramitar" color="warning" data-testid="area-trabalho-tramitar-lote" @click="tramitarEmLote" />
          <q-btn
            flat
            no-caps
            size="sm"
            icon="draw"
            label="Assinar"
            color="secondary"
            data-testid="area-trabalho-assinar-lote"
            :disable="linhasSelecionadasAssinaveis.length === 0"
            @click="assinarEmLote"
          />
          <q-btn
            flat
            no-caps
            size="sm"
            icon="draw"
            color="negative"
            label="Cancelar Assinatura"
            data-testid="area-trabalho-cancelar-assinatura-lote"
            :disable="linhasSelecionadasCancelaveis.length === 0"
            @click="cancelarAssinaturaEmLote"
          />
          <q-btn
            flat
            no-caps
            size="sm"
            icon="archive"
            label="Arquivar"
            color="grey-7"
            data-testid="area-trabalho-arquivar-lote"
            :disable="linhasSelecionadasArquivaveis.length === 0"
            @click="arquivarEmLote"
          />
        </div>
      </q-card-section>
    </q-card>

    <ModalNovoDocumento
      v-model="modalNovoDocumento"
      :unidade-label="unidadeLabel"
      :tipo-doc-options="tipoDocOptions"
      :loading="criandoDocumento"
      @confirm="criarNovoDocumento"
    />

    <ModalTramitacao
      v-model="modalTramitar"
      :document="documentoTramitacao || undefined"
      :origem-label="unidadeLabel"
      :unidades-options="unidadesDestinoOptions"
      :loading="tramitando"
      @confirm="confirmarTramitacao"
    />

    <ModalAssinatura
      v-model="modalAssinar"
      :documents="linhasAssinatura"
      :loading="assinando"
      @confirm="confirmarAssinatura"
    />

    <ModalCancelarAssinatura
      v-model="modalCancelarAssinatura"
      :documents="linhasCancelamentoAssinatura"
      :loading="cancelandoAssinatura"
      @confirm="confirmarCancelamentoAssinatura"
    />

    <ModalArquivamento
      v-model="modalArquivar"
      :documents="linhasArquivamento"
      :loading="arquivando"
      @confirm="confirmarArquivamento"
    />

    <ModalEdicaoDocumento
      v-model="modalEditar"
      :document="documentoEdicao || undefined"
      :loading="editando"
      @confirm="confirmarEdicao"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'

import ModalAssinatura from '../components/ModalAssinatura.vue'
import ModalCancelarAssinatura from '../components/ModalCancelarAssinatura.vue'
import ModalNovoDocumento from '../components/ModalNovoDocumento.vue'
import ModalArquivamento from '../components/ModalArquivamento.vue'
import ModalEdicaoDocumento from '../components/ModalEdicaoDocumento.vue'
import ModalTramitacao from '../components/ModalTramitacao.vue'
import { useAcoesAreaTrabalho } from '../composables/useAcoesAreaTrabalho'
import { useDocumentoPermissoes } from '../composables/useDocumentoPermissoes'
import { isDocumentoAssinado, isMinutaDocumento, isProcessoDocumento } from '../utils/documentos'
import type { DocumentoEdicaoModal } from '../types/componentContracts'
import {
  colunasAreaTrabalho,
  opcoesTipo,
  opcoesTipoDocumento,
  opcoesStatus,
  mapaIconeTipo,
  mapaCorTipo,
  mapaCorStatus,
  mapaLabelStatus,
} from '../constants/areaTrabalho'
import { useAreaTrabalhoStore } from '../stores/areaTrabalhoStore'
import type { DocumentoAreaTrabalhoLinha, DocumentoStatus, Unidade } from '../types/models'
import type { FiltrosDocumentoContexto } from '../stores/documentosContexto'
import type { AreaTrabalhoUiContext } from '../stores/areaTrabalhoStore'
import type { TableColumn } from '../types/ui'

interface PaginaAreaTrabalhoProps {
  unidadeId?: string | null;
  unidadeSigla: string;
  unidadeLabel?: string;
  unidades?: Unidade[];
}

const props = withDefaults(defineProps<PaginaAreaTrabalhoProps>(), {
  unidadeId: null,
  unidadeLabel: '',
  unidades: () => [],
})

const route = useRoute()
const documentosStore = useAreaTrabalhoStore()
const { linhasPorContexto, carregandoPorContexto } = storeToRefs(documentosStore)
const {
  canEditar,
  canAssinar,
  canCancelarAssinatura,
  canTramitar,
  canArquivar,
  getEditarTooltip,
  getAssinarTooltip,
  getAssinarColor,
  getArquivarTooltip,
} = useDocumentoPermissoes()

const contexto = computed(() => `${String(route.name || 'area-trabalho')}:${props.unidadeId || 'sem-unidade'}`)
const filtros = computed<FiltrosDocumentoContexto>(() => documentosStore.getFiltros(contexto.value))
const linhas = computed<DocumentoAreaTrabalhoLinha[]>(() => linhasPorContexto.value[contexto.value] || [])
const carregando = computed<boolean>(() => carregandoPorContexto.value[contexto.value] || false)
const estadoUi = computed<AreaTrabalhoUiContext>(() => documentosStore.getUi(contexto.value))

const selecionados = computed({
  get: () => {
    const ids = estadoUi.value.idsSelecionados || []
    return linhas.value.filter((row) => ids.includes(row.documentoId))
  },
  set: (items: DocumentoAreaTrabalhoLinha[]) => {
    documentosStore.setUi(contexto.value, { idsSelecionados: items.map((item) => item.documentoId) })
  },
})

const modalNovoDocumento = computed({
  get: () => estadoUi.value.modalNovoDocumento,
  set: (value) => documentosStore.setUi(contexto.value, { modalNovoDocumento: value }),
})

const modalTramitar = computed({
  get: () => estadoUi.value.modalTramitar,
  set: (value) => documentosStore.setUi(contexto.value, { modalTramitar: value }),
})

const modalAssinar = computed({
  get: () => estadoUi.value.modalAssinar,
  set: (value) => documentosStore.setUi(contexto.value, { modalAssinar: value }),
})

const modalCancelarAssinatura = computed({
  get: () => estadoUi.value.modalCancelarAssinatura,
  set: (value) => documentosStore.setUi(contexto.value, { modalCancelarAssinatura: value }),
})

const modalArquivar = computed({
  get: () => estadoUi.value.modalArquivar,
  set: (value) => documentosStore.setUi(contexto.value, { modalArquivar: value }),
})

const modalEditar = computed({
  get: () => estadoUi.value.modalEditar,
  set: (value) => documentosStore.setUi(contexto.value, { modalEditar: value }),
})

const documentoTramitacao = computed(() => (
  linhas.value.find((row) => row.documentoId === estadoUi.value.idDocumentoTramitar) || null
))

const linhasAssinatura = computed(() => {
  const ids = estadoUi.value.idsAssinando || []
  return linhas.value.filter((row) => ids.includes(row.documentoId))
})

const linhasCancelamentoAssinatura = computed(() => {
  const ids = estadoUi.value.idsCancelandoAssinatura || []
  return linhas.value.filter((row) => ids.includes(row.documentoId))
})

const linhasArquivamento = computed(() => {
  const ids = estadoUi.value.idsArquivando || []
  return linhas.value.filter((row) => ids.includes(row.documentoId))
})

const documentoEdicao = computed<DocumentoEdicaoModal | null>(() => {
  const documento = linhas.value.find((row) => row.documentoId === estadoUi.value.idDocumentoEditando)
  if (!documento || !('conteudo' in documento)) {
    return null
  }

  return {
    documentoId: documento.documentoId,
    protocolo: documento.protocolo,
    tipo: documento.tipo,
    titulo: documento.titulo,
    conteudo: documento.conteudo,
  }
})

const filtroProtocolo = computed({
  get: () => filtros.value.protocolo,
  set: (value: string | null) => documentosStore.setFiltros(contexto.value, { protocolo: value || '' }),
})

const filtroTitulo = computed({
  get: () => filtros.value.titulo,
  set: (value: string | null) => documentosStore.setFiltros(contexto.value, { titulo: value || '' }),
})

const filtroTipo = computed({
  get: () => filtros.value.tipo,
  set: (value: string | null) => documentosStore.setFiltros(contexto.value, { tipo: value ?? null }),
})

const filtroStatus = computed({
  get: () => filtros.value.status,
  set: (value: DocumentoAreaTrabalhoLinha['status']) => documentosStore.setFiltros(contexto.value, { status: value ?? null }),
})

const columns: TableColumn<DocumentoAreaTrabalhoLinha>[] = colunasAreaTrabalho
const tipoOptions = opcoesTipo
const tipoDocOptions = opcoesTipoDocumento
const statusOptions = opcoesStatus
const mapaIconeTipos = mapaIconeTipo
const mapaCorTipos = mapaCorTipo
const mapaRotuloStatus = mapaLabelStatus

function getTipoIcon(tipo: string | null | undefined) {
  if (!tipo) {
    return 'article'
  }

  return mapaIconeTipos[tipo as keyof typeof mapaIconeTipos] || 'article'
}

function getTipoColor(tipo: string | null | undefined) {
  if (!tipo) {
    return 'grey-4'
  }

  return mapaCorTipos[tipo as keyof typeof mapaCorTipos] || 'grey-4'
}

function getStatusColor(status: DocumentoStatus) {
  if (!status) {
    return 'grey-7'
  }

  return mapaCorStatus[status as keyof typeof mapaCorStatus] || 'grey-7'
}

function getStatusLabel(status: DocumentoStatus) {
  if (!status) {
    return ''
  }

  return mapaRotuloStatus[status as keyof typeof mapaRotuloStatus] || status
}

const linhasAreaTrabalho = computed(() => linhas.value.filter((row) => row.status !== 'ARQUIVADO'))
const minutas = computed(() => linhasAreaTrabalho.value.filter((row) => isMinutaDocumento(row) && !isProcessoDocumento(row)))
const documentos = computed(() => linhasAreaTrabalho.value.filter((row) => !isMinutaDocumento(row) && !isProcessoDocumento(row)))
const processos = computed(() => linhasAreaTrabalho.value.filter((row) => isProcessoDocumento(row)))

const linhasFiltradas = computed(() =>
  linhasAreaTrabalho.value.filter((item) => {
    if (filtros.value.protocolo && !item.protocolo.toLowerCase().includes(filtros.value.protocolo.toLowerCase())) return false
    if (filtros.value.titulo && !item.titulo.toLowerCase().includes(filtros.value.titulo.toLowerCase())) return false
    if (filtros.value.tipo && item.tipo !== filtros.value.tipo) return false
    if (filtros.value.status && item.status !== filtros.value.status) return false
    return true
  }),
)

const linhasSelecionadasAssinaveis = computed(() => selecionados.value.filter((row) => canAssinar(row)))
const linhasSelecionadasCancelaveis = computed(() => selecionados.value.filter((row) => canCancelarAssinatura(row)))
const linhasSelecionadasArquivaveis = computed(() => selecionados.value.filter((row) => canArquivar(row)))

const unidadesDestinoOptions = computed(() =>
  props.unidades
    .filter((u) => u.id !== props.unidadeId)
    .map((u) => ({ label: `${u.sigla} — ${u.nome}`, value: u.id }))
)

const {
  criandoDocumento,
  tramitando,
  assinando,
  cancelandoAssinatura,
  arquivando,
  editando,
  assinaturaObservacao,
  carregarDocumentos,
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
} = useAcoesAreaTrabalho({
  props,
  contexto,
  linhas,
  selecionados,
  modalNovoDocumento,
  modalTramitar,
  modalAssinar,
  modalCancelarAssinatura,
  modalArquivar,
  modalEditar,
  linhasAssinatura,
  linhasCancelamentoAssinatura,
  linhasArquivamento,
  documentosStore,
  canAssinar,
  canCancelarAssinatura,
  canArquivar,
})

function onClickAssinar(row: DocumentoAreaTrabalhoLinha) {
  if (isDocumentoAssinado(row)) {
    abrirModalCancelarAssinatura([row])
    return
  }

  abrirModalAssinatura([row])
}

watch(() => props.unidadeId, () => {
  documentosStore.setUi(contexto.value, { idsSelecionados: [] })
  carregarDocumentos()
}, { immediate: true })

watch(modalAssinar, (isOpen) => {
  if (!isOpen && !assinando.value) {
    documentosStore.setUi(contexto.value, { idsAssinando: [] })
    assinaturaObservacao.value = ''
  }
})

watch(modalCancelarAssinatura, (isOpen) => {
  if (!isOpen && !cancelandoAssinatura.value) {
    documentosStore.setUi(contexto.value, { idsCancelandoAssinatura: [] })
  }
})

watch(modalArquivar, (isOpen) => {
  if (!isOpen && !arquivando.value) {
    documentosStore.setUi(contexto.value, { idsArquivando: [] })
  }
})

watch(modalEditar, (isOpen) => {
  if (!isOpen && !editando.value) {
    documentosStore.setUi(contexto.value, { idDocumentoEditando: null })
  }
})
</script>

<style scoped>
.pagina-area-trabalho {
  display: grid;
  gap: 16px;
  padding: 16px;
}

.cabecalho-area-trabalho,
.filter-card,
.table-card {
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(19, 41, 61, 0.08);
}

.titulo-area-trabalho {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.section-title {
  font-size: 1rem;
  font-weight: 700;
  color: #13293d;
}

.section-subtitle {
  margin-top: 4px;
  color: #62717f;
  font-size: 0.88rem;
}

.signature-preview-list {
  display: grid;
  gap: 10px;
  max-height: 240px;
  overflow: auto;
}

.signature-preview-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid rgba(19, 41, 61, 0.08);
  border-radius: 12px;
  background: rgba(248, 250, 252, 0.92);
}

.signature-preview-copy {
  min-width: 0;
}

.signature-preview-title {
  font-weight: 600;
  color: #13293d;
}

.signature-preview-meta {
  margin-top: 4px;
  color: #62717f;
  font-size: 0.84rem;
}

.summary-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.summary-card {
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(19, 41, 61, 0.08);
}

.summary-body {
  display: flex;
  align-items: center;
  gap: 14px;
}

.summary-value {
  font-size: 1.3rem;
  font-weight: 700;
  color: #13293d;
  line-height: 1;
}

.summary-label {
  font-size: 0.78rem;
  color: #62717f;
  margin-top: 2px;
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.action-cell {
  display: flex;
  justify-content: center;
  gap: 2px;
}

.batch-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(27, 153, 139, 0.06);
  border-top: 1px solid rgba(27, 153, 139, 0.15);
}

.batch-text {
  font-size: 0.82rem;
  font-weight: 600;
  color: #1b998b;
}

.batch-btns {
  display: flex;
  gap: 4px;
}

@media (max-width: 768px) {
  .summary-cards {
    grid-template-columns: 1fr;
  }

  .filter-grid {
    grid-template-columns: 1fr;
  }

  .titulo-area-trabalho {
    flex-direction: column;
    align-items: flex-start;
  }

  .batch-actions {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
}
</style>
