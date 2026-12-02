import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'

import { getNavigationByRouteName } from '../router/navigation.config'
import { useUnidadesStore } from '../stores/unidadesStore'

export function useContextoNavegacao() {
  const route = useRoute()
  const unidadesStore = useUnidadesStore()
  const { lista: unidades, selecionadaId, selecionadaSigla } = storeToRefs(unidadesStore)

  const navegacaoAtual = computed(() => (
    getNavigationByRouteName(typeof route.name === 'string' ? route.name : null)
  ))

  const pastaAtual = computed(() => navegacaoAtual.value?.label || 'Dashboard')
  const visaoAtual = computed(() => navegacaoAtual.value?.visao || 'dashboard')

  const idUnidadeDaRota = computed(() => (
    typeof route.params.unidadeId === 'string' ? route.params.unidadeId : null
  ))

  const unidadeAtualDaRota = computed(() => (
    unidades.value.find((item) => String(item.id) === String(idUnidadeDaRota.value)) || null
  ))

  const unidadeAtualSelecionada = computed(() => (
    unidades.value.find((item) => String(item.id) === String(selecionadaId.value)) || null
  ))

  const idUnidadeAtual = computed(() => idUnidadeDaRota.value || selecionadaId.value || null)

  const siglaUnidadeAtual = computed(() => (
    unidadeAtualDaRota.value?.sigla
    || unidadeAtualSelecionada.value?.sigla
    || selecionadaSigla.value
    || ''
  ))

  return {
    navegacaoAtual,
    pastaAtual,
    visaoAtual,
    idUnidadeAtual,
    siglaUnidadeAtual,
  }
}
