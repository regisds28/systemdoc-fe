<template>
  <div :class="{ dark: modoEscuro }">
    <ComponenteCabecalho
      :sidebar-open="barraLateralAberta"
      :dark="modoEscuro"
      @toggle-sidebar="interfaceStore.alternarBarraLateral"
      @toggle-dark="interfaceStore.alternarModoEscuro"
    />
    <ComponenteBarraLateral
      :aberta="barraLateralAberta"
      :dark="modoEscuro"
      :unidades="unidades"
      :id-unidade-selecionada="idUnidadeAtual"
      :visao-atual="visaoAtual"
      @selecionar-contexto="aoSelecionarContexto"
    />
    <RouterView v-slot="{ Component }">
      <component
        :is="Component"
        :barra-lateral-aberta="barraLateralAberta"
        :dark="modoEscuro"
        @documento-recebido="aoDocumentoRecebido"
        @selecionar-unidade="aoAlterarUnidadePainel"
      />
    </RouterView>
    <ComponenteRodape :dark="modoEscuro" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'

import ComponenteRodape from './components/ComponenteRodape.vue'
import ComponenteCabecalho from './components/ComponenteCabecalho.vue'
import ComponenteBarraLateral from './components/ComponenteBarraLateral.vue'
import { useContextoNavegacao } from './composables/useContextoNavegacao'
import { resolveNavigationTarget } from './router/navigation.config'
import type {
  PayloadDocumentoRecebido,
  PayloadSelecaoContexto,
  PayloadSelecaoUnidade,
} from './types/actions'
import { getErrorMessage } from './services/api/error'
import { useInterfaceStore } from './stores/interfaceStore'
import { useUnidadesStore } from './stores/unidadesStore'
import type { BreadcrumbItem } from './types/ui'
import { criarNotificacao, mensagensErro } from './utils/notificacoes'

const $q = useQuasar()
const router = useRouter()
const interfaceStore = useInterfaceStore()
const unidadesStore = useUnidadesStore()
const { barraLateralAberta, modoEscuro } = storeToRefs(interfaceStore)
const { lista: unidades } = storeToRefs(unidadesStore)
const { navegacaoAtual, pastaAtual, visaoAtual, idUnidadeAtual, siglaUnidadeAtual } = useContextoNavegacao()

onMounted(() => {
  carregarUnidades()
})

async function carregarUnidades() {
  try {
    await unidadesStore.carregarUnidades()
  } catch (error) {
    $q.notify(criarNotificacao(
      'negative',
      getErrorMessage(error, mensagensErro.carregarUnidades),
    ))
  }
}

function aoSelecionarContexto(payload: PayloadSelecaoContexto) {
  if (payload?.resetUnidade) {
    unidadesStore.limparSelecionada()
    const destino = resolveNavigationTarget('dashboard')
    if (destino) {
      router.push(destino)
    }
    return
  }

  if (payload?.visao) {
    unidadesStore.setSelecionada(payload)

    const destino = resolveNavigationTarget(payload.visao, {
      unidadeId: payload.unidadeId,
    })
    if (!destino) {
      return
    }

    router.push(destino)
    return
  }

  unidadesStore.setSelecionada(payload)
}

function aoAlterarUnidadePainel(payload: PayloadSelecaoUnidade) {
  unidadesStore.setSelecionada(payload)
}

function aoDocumentoRecebido(payload: PayloadDocumentoRecebido) {
  const unidade = unidades.value.find((item) => item.id === payload?.unidadeId)
  if (!unidade) {
    return
  }

  unidadesStore.setSelecionada({
    unidadeId: unidade.id,
    unidadeSigla: unidade.sigla,
  })

  const destino = resolveNavigationTarget('area-trabalho', { unidadeId: unidade.id })
  if (destino) {
    router.push(destino)
  }
}

watch(
  [pastaAtual, siglaUnidadeAtual],
  ([pasta, unidadeSigla]) => {
    const itens: BreadcrumbItem[] = [{ label: 'Home', icon: 'home' }]

    if (!navegacaoAtual.value?.requiresUnidade) {
      itens.push({ label: pasta })
      interfaceStore.definirBreadcrumbs(itens)
      return
    }

    if (unidadeSigla) {
      itens.push({ label: unidadeSigla })
    }

    itens.push({ label: pasta })
    interfaceStore.definirBreadcrumbs(itens)
  },
  { immediate: true },
)
</script>
