import { defineStore } from 'pinia'
import { criarUnidade, buscarUnidades } from '../services/unidadesService'
import type { PayloadCriarUnidade } from '../types/actions'
import type { Unidade } from '../types/models'

export interface UnidadesState {
  lista: Unidade[];
  selecionadaId: string | null;
  selecionadaSigla: string;
  carregando: boolean;
  salvando: boolean;
}

export const useUnidadesStore = defineStore('unidades', {
  state: (): UnidadesState => ({
    lista: [],
    selecionadaId: null,
    selecionadaSigla: '',
    carregando: false,
    salvando: false,
  }),
  actions: {
    setSelecionada(dados?: { unidadeId?: string | number | null; unidadeSigla?: string }) {
      this.selecionadaId = dados?.unidadeId ? String(dados.unidadeId) : null
      this.selecionadaSigla = dados?.unidadeSigla ?? ''
    },
    limparSelecionada() {
      this.selecionadaId = null
      this.selecionadaSigla = ''
    },
    async carregarUnidades() {
      this.carregando = true
      try {
        this.lista = await buscarUnidades()
      } finally {
        this.carregando = false
      }
    },
    async criarUnidade(dados: PayloadCriarUnidade) {
      this.salvando = true
      try {
        const novaUnidade = await criarUnidade(dados)
        this.lista = [novaUnidade, ...this.lista]
        return novaUnidade
      } finally {
        this.salvando = false
      }
    },
  },
})
