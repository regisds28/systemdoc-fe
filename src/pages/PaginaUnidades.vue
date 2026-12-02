<template>
  <section class="units-page">
    <q-card flat class="search-card">
      <q-card-section>
        <div class="section-title">Busca de Unidades Tramitadoras</div>
      </q-card-section>

      <q-card-section class="search-grid">
        <q-input
          v-model="filters.sigla"
          outlined
          dense
          label="Sigla"
          clearable
        />
        <q-input
          v-model="filters.nome"
          outlined
          dense
          label="Nome"
          clearable
        />
      </q-card-section>
    </q-card>

    <q-card flat class="table-card">
      <q-card-section class="table-header">
        <div class="section-title">Unidades cadastradas</div>
        <q-btn
          color="secondary"
          icon="add"
          no-caps
          label="Cadastrar nova unidade"
          data-testid="unidades-cadastrar"
          @click="dialogOpen = true"
        />
      </q-card-section>

      <q-separator />

      <q-table
        flat
        :loading="loading"
        :rows="filteredRows"
        :columns="columns"
        row-key="id"
        :pagination="{ rowsPerPage: 10 }"
        no-data-label="Nenhuma unidade encontrada."
      >
        <template #body-cell-ativa="props">
          <q-td :props="props">
            <q-badge :color="props.value ? 'positive' : 'negative'">
              {{ props.value ? 'Ativa' : 'Inativa' }}
            </q-badge>
          </q-td>
        </template>

        <template #body-cell-criadaEm="props">
          <q-td :props="props">
            {{ formatDate(props.value) }}
          </q-td>
        </template>
      </q-table>
    </q-card>

    <ModalCadastroUnidade
      v-model="dialogOpen"
      :loading="saving"
      @confirm="submitForm"
    />
  </section>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import ModalCadastroUnidade from '../components/ModalCadastroUnidade.vue'
import type { PayloadCriarUnidade } from '../types/actions'
import type { Unidade } from '../types/models'
import type { TableColumn } from '../types/ui'

interface PaginaUnidadesProps {
  unidades?: Unidade[];
  loading?: boolean;
  saving?: boolean;
  criarUnidadeAcao?: ((_payload: PayloadCriarUnidade) => Promise<unknown>) | null;
}

const props = withDefaults(defineProps<PaginaUnidadesProps>(), {
  unidades: () => [],
  loading: false,
  saving: false,
  criarUnidadeAcao: null,
})

const dialogOpen = ref(false)
const filters = reactive({
  sigla: '',
  nome: '',
})

const columns: TableColumn<Unidade>[] = [
  { name: 'sigla', label: 'Sigla', field: 'sigla', align: 'left', sortable: true },
  { name: 'nome', label: 'Nome', field: 'nome', align: 'left', sortable: true },
  { name: 'ativa', label: 'Status', field: 'ativa', align: 'left', sortable: true },
  { name: 'criadaEm', label: 'Criada em', field: 'criadaEm', align: 'left', sortable: true },
]

const filteredRows = computed(() =>
  props.unidades.filter((item) => {
    const matchSigla = item.sigla.toLowerCase().includes(filters.sigla.toLowerCase())
    const matchNome = item.nome.toLowerCase().includes(filters.nome.toLowerCase())
    return matchSigla && matchNome
  }),
)

async function submitForm(payload: PayloadCriarUnidade) {
  if (!props.criarUnidadeAcao) {
    return
  }

  try {
    await props.criarUnidadeAcao(payload)
    dialogOpen.value = false
  } catch {

  }
}

function formatDate(value: string | null) {
  if (!value) {
    return 'Nao informado'
  }

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value))
}
</script>

<style scoped>
.units-page {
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

@media (max-width: 768px) {
  .search-grid {
    grid-template-columns: 1fr;
  }

  .table-header {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
