<template>
  <section class="dashboard-page">
    <section class="dashboard-hero">
      <div class="hero-copy">
        <p class="eyebrow">Dashboard operacional</p>
        <h1>{{ tituloHeroi }}</h1>
        <p class="hero-text">{{ textoHeroi }}</p>

        <div class="hero-actions">
          <q-select
            v-model="idUnidadeSelecionada"
            outlined
            dense
            emit-value
            map-options
            class="hero-select"
            color="secondary"
            label="Selecionar unidade"
            :options="opcoesUnidade"
          />
          <q-btn
            color="secondary"
            unelevated
            no-caps
            icon="workspaces"
            label="Abrir área de trabalho"
            :disable="!idUnidadeSelecionada"
            @click="selecionarVisao('area-trabalho')"
          />
          <q-btn
            flat
            no-caps
            icon="move_to_inbox"
            label="Ir para recebimento"
            :disable="!idUnidadeSelecionada"
            @click="selecionarVisao('a-receber')"
          />
          <q-btn
            flat
            no-caps
            icon="account_tree"
            label="Gerir unidades"
            @click="selecionarVisao('unidades')"
          />
        </div>
      </div>

      <q-card flat class="context-card">
        <q-card-section class="context-section">
          <div class="section-label">Contexto atual</div>
          <div class="context-row">
            <span>Unidade</span>
            <strong>{{ unidadeLabel || 'Não selecionada' }}</strong>
          </div>
          <div class="context-row">
            <span>Pasta atual</span>
            <strong>{{ pastaAtual || 'Dashboard' }}</strong>
          </div>
          <div class="context-row">
            <span>Disponíveis para assinatura</span>
            <strong>{{ totalDocumentosAssinaveis }}</strong>
          </div>
        </q-card-section>

        <q-separator />

        <q-card-section class="context-section">
          <div class="section-label">Leitura rápida</div>
          <p class="context-summary">{{ resumoOperacional }}</p>
          <q-badge
            :color="unidadeId ? 'secondary' : 'grey-7'"
            text-color="white"
            class="context-badge"
          >
            {{ unidadeId ? 'Unidade em foco' : 'Selecione uma unidade' }}
          </q-badge>
        </q-card-section>
      </q-card>
    </section>

    <section class="metricas-grid">
      <button
        v-for="metric in metricas"
        :key="metric.label"
        type="button"
        class="metric-card"
        :disabled="metric.disabled"
        @click="selecionarVisao(metric.visao)"
      >
        <div class="metric-head">
          <div>
            <div class="section-label">{{ metric.label }}</div>
            <div class="metric-value">{{ metric.value }}</div>
          </div>
          <q-icon :name="metric.icon" :color="metric.color" size="26px" />
        </div>
        <div class="metric-text">{{ metric.text }}</div>
      </button>
    </section>

    <section class="dashboard-grid">
      <q-card flat class="dashboard-panel">
        <q-card-section class="panel-header">
          <div>
            <div class="section-label">Próximas ações</div>
            <div class="panel-titulo">O que pede atenção agora</div>
          </div>
        </q-card-section>
        <q-separator />
        <q-card-section>
          <div v-if="itensAcao.length === 0" class="empty-state">
            Nenhuma ação prioritária no momento.
          </div>
          <div v-else class="action-list">
            <button
              v-for="item in itensAcao"
              :key="item.titulo"
              type="button"
              class="action-item"
              :disabled="item.disabled"
              @click="selecionarVisao(item.visao)"
            >
              <div class="action-main">
                <q-icon :name="item.icon" :color="item.color" size="20px" />
                <div>
                  <div class="action-titulo">{{ item.titulo }}</div>
                  <div class="action-text">{{ item.text }}</div>
                </div>
              </div>
              <q-badge :color="item.badgeColor" text-color="white">
                {{ item.badge }}
              </q-badge>
            </button>
          </div>
        </q-card-section>
      </q-card>

      <q-card flat class="dashboard-panel">
        <q-card-section class="panel-header">
          <div>
            <div class="section-label">Status da unidade</div>
            <div class="panel-titulo">Distribuição dos documentos em trabalho</div>
          </div>
          <q-btn
            flat
            dense
            round
            icon="refresh"
            color="secondary"
            :loading="carregandoDadosOperacionais"
            @click="carregarDadosOperacionais"
          />
        </q-card-section>
        <q-separator />
        <q-card-section>
          <div v-if="!unidadeId" class="empty-state">
            Selecione uma unidade para ver os volumes por status.
          </div>
          <div v-else-if="carregandoDadosOperacionais" class="empty-state">
            Carregando dados da unidade...
          </div>
          <div v-else-if="erroOperacional" class="empty-state">
            {{ erroOperacional }}
          </div>
          <div v-else class="status-list">
            <article
              v-for="status in cartoesStatus"
              :key="status.label"
              class="status-item"
            >
              <div class="status-head">
                <span>{{ status.label }}</span>
                <strong>{{ status.count }}</strong>
              </div>
              <div class="status-track">
                <div
                  class="status-fill"
                  :style="{
                    width: `${status.percentage}%`,
                    background: status.color,
                  }"
                ></div>
              </div>
            </article>
          </div>
        </q-card-section>
      </q-card>

      <q-card flat class="dashboard-panel">
        <q-card-section class="panel-header">
          <div>
            <div class="section-label">Fila crítica</div>
            <div class="panel-titulo">Documentos disponíveis para assinatura</div>
          </div>
          <q-btn
            flat
            dense
            round
            icon="refresh"
            color="secondary"
            :loading="carregandoDadosOperacionais"
            @click="carregarDadosOperacionais"
          />
        </q-card-section>
        <q-separator />
        <q-card-section>
          <div v-if="!unidadeId" class="empty-state">
            Selecione uma unidade para ver os documentos disponíveis para assinatura.
          </div>
          <div v-else-if="carregandoDadosOperacionais" class="empty-state">
            Carregando documentos disponíveis para assinatura...
          </div>
          <div v-else-if="documentosAssinaveis.length === 0" class="empty-state">
            Nenhum documento disponível para assinatura.
          </div>
          <div v-else class="signature-list">
            <article
              v-for="documento in documentosAssinaveis"
              :key="documento.documentoId"
              class="signature-item"
            >
              <div>
                <div class="signature-name">{{ documento.titulo }}</div>
                <div class="signature-meta">
                  {{ documento.protocolo }} · {{ getStatusLabel(documento.status) || documento.status }}
                </div>
              </div>
              <div class="signature-side">
                <q-badge color="warning" text-color="dark">
                  Assinável
                </q-badge>
                <span v-if="documento.dataReferencia">{{ formatDate(documento.dataReferencia) }}</span>
              </div>
            </article>
          </div>
        </q-card-section>
      </q-card>

      <q-card flat class="dashboard-panel recent-panel">
        <q-card-section class="panel-header">
          <div>
            <div class="section-label">Itens recentes</div>
            <div class="panel-titulo">Últimos documentos visíveis no contexto</div>
          </div>
        </q-card-section>
        <q-separator />
        <q-card-section>
          <div v-if="!unidadeId" class="empty-state">
            Selecione uma unidade para carregar os itens recentes.
          </div>
          <div v-else-if="carregandoDadosOperacionais" class="empty-state">
            Carregando documentos...
          </div>
          <div v-else-if="itensRecentes.length === 0" class="empty-state">
            Nenhum documento com data disponível para montar a lista de recentes.
          </div>
          <div v-else class="recent-list">
            <article
              v-for="item in itensRecentes"
              :key="`${item.origem}-${item.documentoId}`"
              class="recent-item"
            >
              <div class="recent-main">
                <div class="recent-titulo">{{ item.titulo }}</div>
                <div class="recent-meta">
                  {{ item.protocolo }} · {{ item.rotuloOrigem }}
                </div>
              </div>
              <div class="recent-side">
                <q-badge :color="getStatusColor(item.status)" text-color="white">
                  {{ getStatusLabel(item.status) || item.status }}
                </q-badge>
                <span>{{ formatDate(item.dataReferencia) }}</span>
              </div>
            </article>
          </div>
        </q-card-section>
      </q-card>
    </section>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { useDadosOperacionaisPainel } from '../composables/useDadosOperacionaisPainel'
import { isDocumentoArquivado, podeAssinarDocumento } from '../utils/documentos'
import {
  mapaCorStatusPainel,
  mapaLabelStatusPainel,
  ordemStatusPainel,
} from '../constants/painel'
import type { PayloadSelecaoUnidade } from '../types/actions'
import type { DocumentoLinha, DocumentoStatus, Unidade } from '../types/models'
import type { VisaoNavegacao } from '../types/navigation'

interface PainelProps {
  unidades?: Unidade[];
  unidadeId?: string | null;
  unidadeLabel?: string;
  pastaAtual?: string;
}

interface OpcaoUnidade {
  label: string;
  value: string;
}

interface MetricaPainel {
  label: string;
  value: number;
  text: string;
  icon: string;
  color: string;
  visao: VisaoNavegacao;
  disabled: boolean;
}

interface ItemAcaoPainel {
  titulo: string;
  text: string;
  badge: string;
  badgeColor: string;
  icon: string;
  color: string;
  visao: VisaoNavegacao;
  disabled: boolean;
}

interface CartaoStatusPainel {
  label: string;
  count: number;
  percentage: number;
  color: string;
}

type ItemRecentePainel = Pick<
  DocumentoLinha,
  'documentoId' | 'protocolo' | 'titulo' | 'status' | 'dataReferencia'
> & {
  origem: 'area-trabalho' | 'a-receber' | 'enviados';
  rotuloOrigem: string;
}

const props = withDefaults(defineProps<PainelProps>(), {
  unidades: () => [],
  unidadeId: null,
  unidadeLabel: '',
  pastaAtual: 'Dashboard',
})

const emit = defineEmits<{
  'selecionar-visao': [visao: VisaoNavegacao];
  'selecionar-unidade': [payload: PayloadSelecaoUnidade];
}>()

const idUnidadeSelecionada = ref(props.unidadeId)

const mapaRotuloStatus = mapaLabelStatusPainel
const mapaCorStatus = mapaCorStatusPainel
const ordemStatus = ordemStatusPainel
const {
  carregandoDadosOperacionais,
  erroOperacional,
  linhasAreaTrabalho,
  linhasAReceber,
  linhasEnviados,
  linhasArquivados,
  carregarDadosOperacionais,
} = useDadosOperacionaisPainel({
  unidadeId: computed(() => props.unidadeId),
})

const totalAreaTrabalho = computed(() => linhasAreaTrabalho.value.filter((item) => !isDocumentoArquivado(item)).length)
const totalAReceberPendente = computed(() => linhasAReceber.value.length)
const totalEnviados = computed(() => linhasEnviados.value.length)
const totalArquivados = computed(() => linhasArquivados.value.length)
const documentosAssinaveis = computed(() => linhasAreaTrabalho.value
  .filter((item) => podeAssinarDocumento(item))
  .slice(0, 5))
const totalDocumentosAssinaveis = computed(() => linhasAreaTrabalho.value
  .filter((item) => podeAssinarDocumento(item)).length)
const opcoesUnidade = computed<OpcaoUnidade[]>(() => props.unidades.map((unidade) => ({
  label: `${unidade.sigla} - ${unidade.nome}`,
  value: unidade.id,
})))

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

const tituloHeroi = computed(() => (
  props.unidadeLabel
    ? `Operação da unidade ${props.unidadeLabel}`
    : 'Painel inicial do systemDoc'
))

const textoHeroi = computed(() => (
  props.unidadeId
    ? 'O dashboard resume o que está em trabalho, o que ainda precisa ser recebido e onde existe gargalo imediato.'
    : 'Selecione uma unidade na lateral para transformar a home em um painel operacional com dados reais.'
))

const resumoOperacional = computed(() => {
  if (!props.unidadeId) {
    return 'Sem unidade em foco. O dashboard fica mínimo até que um contexto operacional seja selecionado.'
  }

  if (totalAReceberPendente.value > 0) {
    return `${totalAReceberPendente.value} documento(s) aguardam recebimento e devem ser tratados antes de seguir com a área de trabalho.`
  }

  if (totalDocumentosAssinaveis.value > 0) {
    return `${totalDocumentosAssinaveis.value} documento(s) seguem disponíveis para assinatura na unidade.`
  }

  return `${totalAreaTrabalho.value} item(ns) estão em trabalho na unidade, com ${totalArquivados.value} já encerrado(s).`
})

const metricas = computed<MetricaPainel[]>(() => [
  {
    label: 'Em trabalho',
    value: totalAreaTrabalho.value,
    text: 'Documentos recebidos e ainda ativos na unidade.',
    icon: 'workspaces',
     color: 'secondary',
    visao: 'area-trabalho',
    disabled: !props.unidadeId,
  },
  {
    label: 'A receber',
    value: totalAReceberPendente.value,
    text: 'Entradas aguardando aceite ou recusa.',
    icon: 'move_to_inbox',
     color: 'warning',
    visao: 'a-receber',
    disabled: !props.unidadeId,
  },
  {
    label: 'Enviados',
    value: totalEnviados.value,
    text: 'Saídas registradas pela unidade.',
    icon: 'north_east',
     color: 'positive',
    visao: 'enviados',
    disabled: !props.unidadeId,
  },
  {
    label: 'Arquivados',
    value: totalArquivados.value,
    text: 'Itens concluídos e já encerrados.',
    icon: 'archive',
     color: 'grey-8',
    visao: 'arquivados',
    disabled: !props.unidadeId,
  },
])

const itensAcao = computed<ItemAcaoPainel[]>(() => {
  if (!props.unidadeId) {
    return [{
      titulo: 'Selecionar unidade',
      text: 'Escolha uma unidade na lateral para habilitar o contexto operacional.',
      badge: 'Pendente',
      badgeColor: 'grey-7',
      icon: 'account_tree',
       color: 'secondary',
      visao: 'unidades',
      disabled: false,
    }]
  }

  return [
    {
      titulo: 'Recebimento pendente',
      text: 'Trate primeiro os documentos que ainda não entraram formalmente na unidade.',
      badge: `${totalAReceberPendente.value} item(ns)`,
      badgeColor: totalAReceberPendente.value > 0 ? 'warning' : 'positive',
      icon: 'move_to_inbox',
       color: 'warning',
      visao: 'a-receber',
      disabled: false,
    },
    {
      titulo: 'Área de trabalho',
      text: 'Continue a operação dos documentos já recebidos.',
      badge: `${totalAreaTrabalho.value} ativo(s)`,
      badgeColor: totalAreaTrabalho.value > 0 ? 'secondary' : 'grey-7',
      icon: 'workspaces',
       color: 'secondary',
      visao: 'area-trabalho',
      disabled: false,
    },
    {
      titulo: 'Assinaturas diretas',
      text: 'Revise os documentos ativos que ainda podem ser assinados.',
      badge: `${totalDocumentosAssinaveis.value} disponíveis`,
      badgeColor: totalDocumentosAssinaveis.value > 0 ? 'warning' : 'positive',
      icon: 'draw',
       color: 'deep-orange',
      visao: 'area-trabalho',
      disabled: false,
    },
  ]
})

const cartoesStatus = computed<CartaoStatusPainel[]>(() => {
  const linhasEmTrabalho = linhasAreaTrabalho.value.filter((item) => item.status !== 'ARQUIVADO')
  const total = linhasEmTrabalho.length || 1

  return ordemStatus.map((status) => {
    const count = linhasAreaTrabalho.value.filter((item) => item.status === status).length

    return {
      label: getStatusLabel(status as DocumentoStatus),
      count,
      percentage: Math.round((count / total) * 100),
      color: getStatusColor(status as DocumentoStatus),
    }
  })
})

const itensRecentes = computed<ItemRecentePainel[]>(() => {
  const items: ItemRecentePainel[] = [
    ...linhasAreaTrabalho.value.map((item) => ({ ...item, origem: 'area-trabalho' as const, rotuloOrigem: 'Área de trabalho' })),
    ...linhasAReceber.value.map((item) => ({ ...item, origem: 'a-receber' as const, rotuloOrigem: 'A receber' })),
    ...linhasEnviados.value.map((item) => ({ ...item, origem: 'enviados' as const, rotuloOrigem: 'Enviados' })),
  ]

  return items
    .filter((item) => !!item.dataReferencia)
    .slice()
    .sort((left, right) => Date.parse(right.dataReferencia || '') - Date.parse(left.dataReferencia || ''))
    .slice(0, 6)
})

watch(
  () => props.unidadeId,
  (value) => {
    idUnidadeSelecionada.value = value
    carregarDadosOperacionais()
  },
  { immediate: true },
)

watch(idUnidadeSelecionada, (value) => {
  if (value === props.unidadeId) {
    return
  }

  const unidade = props.unidades.find((item) => item.id === value)
  emit('selecionar-unidade', unidade ? {
    unidadeId: unidade.id,
    unidadeSigla: unidade.sigla,
  } : {
    unidadeId: null,
    unidadeSigla: '',
  })
})

function selecionarVisao(visao: VisaoNavegacao) {
  emit('selecionar-visao', visao)
}

function formatDate(value: string | null) {
  if (!value) {
    return 'Sem data'
  }

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value))
}

</script>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
}

.dashboard-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(300px, 0.9fr);
  gap: 20px;
}

.hero-copy,
.context-card,
.metric-card,
.dashboard-panel {
  border: 1px solid rgba(19, 41, 61, 0.08);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 16px 40px rgba(19, 41, 61, 0.06);
}

.hero-copy {
  padding: 28px;
  background:
    radial-gradient(circle at top right, rgba(27, 153, 139, 0.12), transparent 26%),
    linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(245, 246, 248, 0.96));
}

.eyebrow,
.section-label {
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 0.72rem;
  font-weight: 700;
   color: #61707d;
}

.hero-copy h1,
.panel-titulo,
.metric-value,
.action-titulo,
.signature-name,
.recent-titulo {
  margin: 0;
   color: #13293d;
}

.hero-copy h1 {
  font-size: clamp(2rem, 2.6vw, 3rem);
  line-height: 1.05;
  max-width: 12ch;
}

.hero-text,
.context-summary,
.metric-text,
.action-text,
.signature-meta,
.recent-meta,
.recent-side span {
  margin: 0;
   color: #5f6c77;
  line-height: 1.5;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}

.hero-select {
  min-width: 280px;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 12px;
}

.context-section {
  display: grid;
  gap: 12px;
  padding: 22px;
}

.context-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
   color: #5f6c77;
}

.context-row strong {
   color: #13293d;
}

.context-badge {
  width: fit-content;
}

.metricas-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.metric-card {
  padding: 20px;
  text-align: left;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.metric-card:disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.metric-card:not(:disabled):hover {
  transform: translateY(-2px);
  box-shadow: 0 20px 40px rgba(19, 41, 61, 0.1);
}

.metric-head,
.panel-header,
.status-head,
.signature-item,
.recent-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.metric-value {
  font-size: 2rem;
  font-weight: 700;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.dashboard-panel {
  min-height: 280px;
}

.recent-panel {
  grid-column: span 2;
}

.panel-header {
  padding: 22px 22px 18px;
}

.action-list,
.status-list,
.signature-list,
.recent-list {
  display: grid;
  gap: 12px;
}

.action-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 14px 16px;
  border: 1px solid rgba(19, 41, 61, 0.08);
  border-radius: 18px;
  background: #f8fafc;
  text-align: left;
  cursor: pointer;
}

.action-item:disabled {
  cursor: not-allowed;
}

.action-main,
.recent-main {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.status-item {
  display: grid;
  gap: 8px;
}

.status-track {
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: #e7edf2;
  overflow: hidden;
}

.status-fill {
  height: 100%;
  border-radius: inherit;
}

.signature-item,
.recent-item {
  padding: 14px 0;
  border-bottom: 1px solid rgba(19, 41, 61, 0.08);
}

.signature-item:last-child,
.recent-item:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.signature-side,
.recent-side {
  display: grid;
  justify-items: end;
  gap: 8px;
  text-align: right;
}

.empty-state {
  display: grid;
  place-items: center;
  min-height: 180px;
   color: #6a7883;
  text-align: center;
}

@media (max-width: 1120px) {
  .dashboard-hero,
  .metricas-grid,
  .dashboard-grid {
    grid-template-columns: 1fr;
  }

  .recent-panel {
    grid-column: auto;
  }
}

@media (max-width: 768px) {
  .dashboard-page {
    padding: 16px;
  }

  .hero-copy,
  .context-section,
  .metric-card,
  .panel-header {
    padding-left: 18px;
    padding-right: 18px;
  }

  .context-row,
  .action-item,
  .signature-item,
  .recent-item {
    align-items: flex-start;
    flex-direction: column;
  }

  .signature-side,
  .recent-side {
    justify-items: start;
    text-align: left;
  }
}
</style>
