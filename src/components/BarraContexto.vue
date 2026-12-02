<template>
  <div :class="['context-toolbar', { 'toolbar-dark': dark }]">

    <div class="toolbar-left">
      <q-breadcrumbs active-color="secondary" class="breadcrumbs">
        <q-breadcrumbs-el
          v-for="(crumb, index) in breadcrumbs"
          :key="index"
          :label="crumb.label"
          :icon="crumb.icon"
          :class="{ 'crumb-active': index === breadcrumbs.length - 1 }"
        />
      </q-breadcrumbs>
    </div>

    <div class="toolbar-right">
      <q-btn
        flat
        dense
        no-caps
        size="sm"
        icon="dashboard"
        :label="dashboardNavigation?.label || 'Dashboard'"
        class="toolbar-btn"
        @click="$emit('selecionar-visao', 'dashboard')"
      >
        <q-tooltip>Voltar para o painel principal</q-tooltip>
      </q-btn>
      <q-btn
        flat
        dense
        no-caps
        size="sm"
        icon="account_tree"
        :label="unidadesNavigation?.label || 'Unidades Tramitadoras'"
        class="toolbar-btn btn-primary"
        @click="$emit('selecionar-visao', 'unidades')"
      >
        <q-tooltip>Abrir cadastro e consulta de unidades tramitadoras</q-tooltip>
      </q-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getNavigationByView } from '../router/navigation.config'
import type { BarraContextoProps } from '../types/componentContracts'
import type { VisaoNavegacao } from '../types/navigation'

defineEmits<{
  'selecionar-visao': [visao: VisaoNavegacao];
}>()

const dashboardNavigation = getNavigationByView('dashboard')
const unidadesNavigation = getNavigationByView('unidades')

withDefaults(defineProps<BarraContextoProps>(), {
  dark: false,
  breadcrumbs: () => [],
})
</script>

<style scoped>
.context-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 46px;
  padding: 0 20px;
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(19, 41, 61, 0.08);
  transition: background 0.3s ease, border-color 0.3s ease;
}

.toolbar-dark {
  background: rgba(22, 33, 46, 0.5);
  border-bottom-color: rgba(255, 255, 255, 0.06);
}

.toolbar-dark .toolbar-btn {
  color: rgba(255, 255, 255, 0.7);
}

.toolbar-dark .toolbar-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #edf4f6;
}

.toolbar-dark .btn-primary {
  color: #1b998b;
}

.toolbar-dark :deep(.q-breadcrumbs__separator),
.toolbar-dark :deep(.q-breadcrumbs__el),
.toolbar-dark :deep(.q-breadcrumbs__el .q-icon),
.toolbar-dark :deep(.q-breadcrumbs .q-btn__content),
.toolbar-dark :deep(.q-breadcrumbs a),
.toolbar-dark :deep(.q-breadcrumbs span),
.toolbar-dark :deep(.q-breadcrumbs div) {
  color: rgba(255, 255, 255, 0.45) !important;
}

.toolbar-dark :deep(.q-breadcrumbs__el--active),
.toolbar-dark :deep(.q-breadcrumbs__el--active .q-icon),
.toolbar-dark :deep(.text-secondary) {
  color: #1b998b !important;
}

.toolbar-left {
  display: flex;
  align-items: center;
}

.breadcrumbs {
  font-size: 0.82rem;
}

.breadcrumbs :deep(.q-breadcrumbs__separator) {
  color: rgba(19, 41, 61, 0.3);
}

.breadcrumbs :deep(.q-breadcrumbs__el) {
  color: rgba(19, 41, 61, 0.55);
  font-weight: 500;
}

.breadcrumbs :deep(.q-breadcrumbs__el--active) {
  color: #1b998b;
  font-weight: 600;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 4px;
}

.toolbar-btn {
  font-size: 0.78rem;
  font-weight: 500;
  color: rgba(19, 41, 61, 0.65);
  border-radius: 8px;
  padding: 4px 12px;
  transition: all 0.2s ease;
}

.toolbar-btn:hover {
  background: rgba(19, 41, 61, 0.06);
  color: #13293d;
}

.btn-primary {
  color: #1b998b;
  font-weight: 600;
}

.btn-primary:hover {
  background: rgba(27, 153, 139, 0.1);
}

@media (max-width: 768px) {
  .toolbar-left {
    display: none;
  }

  .context-toolbar {
    justify-content: flex-end;
    padding: 0 12px;
  }
}
</style>
