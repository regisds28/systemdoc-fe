<template>
  <main :class="['page', { 'page-sidebar-closed': !barraLateralAberta, 'page-dark': dark }]">
    <BarraContexto
      :dark="dark"
      :breadcrumbs="breadcrumbs"
      @selecionar-visao="irParaVisao"
    />
    <RouterView v-slot="{ Component }">
      <component
        :is="Component"
        v-bind="pageProps"
        @selecionar-visao="irParaVisao"
        @selecionar-unidade="emit('selecionar-unidade', $event)"
        @documento-recebido="emit('documento-recebido', $event)"
      />
    </RouterView>
  </main>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'

import BarraContexto from '../components/BarraContexto.vue'
import { useContextoNavegacao } from '../composables/useContextoNavegacao'
import { buildPageProps } from './layoutContexto.helpers'
import { resolveNavigationTarget } from '../router/navigation.config'
import type {
  PayloadCriarUnidade,
  PayloadDocumentoRecebido,
  PayloadSelecaoUnidade,
} from '../types/actions'
import { getErrorMessage } from '../services/api/error'
import { useInterfaceStore } from '../stores/interfaceStore'
import { useUnidadesStore } from '../stores/unidadesStore'
import { criarNotificacao, mensagensErro, mensagensSucesso } from '../utils/notificacoes'

const emit = defineEmits<{
  'documento-recebido': [payload: PayloadDocumentoRecebido];
  'selecionar-unidade': [payload: PayloadSelecaoUnidade];
}>()
const $q = useQuasar()
const route = useRoute()
const router = useRouter()
const interfaceStore = useInterfaceStore()
const unidadesStore = useUnidadesStore()
const { breadcrumbs } = storeToRefs(interfaceStore)
const { carregando: carregandoUnidades, salvando: salvandoUnidade, lista: unidades } = storeToRefs(unidadesStore)
const { navegacaoAtual, visaoAtual, idUnidadeAtual, siglaUnidadeAtual, pastaAtual } = useContextoNavegacao()

withDefaults(defineProps<{
  barraLateralAberta?: boolean;
  dark?: boolean;
}>(), {
  barraLateralAberta: true,
  dark: false,
})

const pageProps = computed(() => {
  return buildPageProps({
    visaoAtual: visaoAtual.value,
    navegacaoAtual: navegacaoAtual.value,
    unidades: unidades.value,
    idUnidadeAtual: idUnidadeAtual.value,
    siglaUnidadeAtual: siglaUnidadeAtual.value,
    pastaAtual: pastaAtual.value,
    carregandoUnidades: carregandoUnidades.value,
    salvandoUnidade: salvandoUnidade.value,
    criarUnidadeAcao: criarUnidade,
  })
})

function resolverRotaPorVisao(visao: Parameters<typeof resolveNavigationTarget>[0]) {
  const unidadeIdAtiva = typeof route.params.unidadeId === 'string'
    ? route.params.unidadeId
    : idUnidadeAtual.value

  return resolveNavigationTarget(visao, { unidadeId: unidadeIdAtiva })
}

function irParaVisao(visao: Parameters<typeof resolveNavigationTarget>[0]) {
  const destino = resolverRotaPorVisao(visao)
  if (!destino) {
    return
  }

  const resolvido = router.resolve(destino)
  if (resolvido.fullPath === route.fullPath) {
    return
  }

  router.push(destino)
}

async function criarUnidade(payload: PayloadCriarUnidade) {
  try {
    const novaUnidade = await unidadesStore.criarUnidade(payload)

    $q.notify(criarNotificacao('positive', mensagensSucesso.unidadeCadastrada))

    return novaUnidade
  } catch (error) {
    $q.notify(criarNotificacao(
      'negative',
      getErrorMessage(error, mensagensErro.cadastrarUnidade),
    ))
    throw error
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding-top: 92px;
  padding-bottom: 56px;
  padding-left: 320px;
  color: #13293d;
  background: #eef1f5;
  transition: padding-left 0.35s cubic-bezier(0.4, 0, 0.2, 1),
              background 0.3s ease,
              color 0.3s ease;
}

.page-sidebar-closed {
  padding-left: 0;
}

.page-dark {
  background: #0f1923;
  color: #edf4f6;
}

.page-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
}

@media (max-width: 768px) {
  .page {
    padding-left: 0;
  }
}
</style>
