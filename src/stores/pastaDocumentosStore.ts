import { defineStore } from 'pinia'

import { buscarDocumentos, buscarDocumentosEnviados } from '../services/documentosService'
import { normalizarListaDocumentosApi } from '../utils/documentos'
import {
  atualizarFiltrosDocumentoContexto,
  criarEstadoDocumentosContexto,
  definirCarregandoDocumentoContexto,
  definirLinhasDocumentoContexto,
  garantirFiltrosDocumentoContexto,
  type DocumentoContextoState,
  type FiltrosDocumentoContexto,
} from './documentosContexto'
import { executarRequisicaoRecente, iniciarRequisicaoRecente } from '../utils/requisicoes'
import type { DocumentoPastaLinha } from '../types/models'

export interface PastaDocumentosState {
  filtrosPorContexto: DocumentoContextoState<DocumentoPastaLinha>['filtrosPorContexto'];
  linhasPorContexto: DocumentoContextoState<DocumentoPastaLinha>['linhasPorContexto'];
  carregandoPorContexto: DocumentoContextoState<DocumentoPastaLinha>['carregandoPorContexto'];
  requisicaoAtivaPorContexto: DocumentoContextoState<DocumentoPastaLinha>['requisicaoAtivaPorContexto'];
}

export const usePastaDocumentosStore = defineStore('pasta-documentos', {
  state: (): PastaDocumentosState => criarEstadoDocumentosContexto<DocumentoPastaLinha>(),
  actions: {
    garantirFiltros(contexto: string) {
      return garantirFiltrosDocumentoContexto(this.filtrosPorContexto, contexto)
    },
    getFiltros(contexto: string): FiltrosDocumentoContexto {
      return this.garantirFiltros(contexto)
    },
    setFiltros(contexto: string, payload: Partial<FiltrosDocumentoContexto>) {
      atualizarFiltrosDocumentoContexto(this.filtrosPorContexto, contexto, payload)
    },
    setLinhas(contexto: string, linhas: DocumentoPastaLinha[]) {
      definirLinhasDocumentoContexto(
        this.linhasPorContexto,
        contexto,
        normalizarListaDocumentosApi(linhas) as DocumentoPastaLinha[],
      )
    },
    removerLinhaPorDocumentoId(contexto: string, documentoId: string | number) {
      const linhas = this.linhasPorContexto[contexto] || []
      this.linhasPorContexto[contexto] = linhas.filter((item) => item.documentoId !== documentoId)
    },
    async carregarDocumentos(params: {
      contexto: string;
      unidadeId: string | number;
      tipoPasta?: string;
      recebido?: boolean;
    }) {
      const { contexto, unidadeId, tipoPasta = 'documentos', recebido } = params

      if (!unidadeId) {
        iniciarRequisicaoRecente(this.requisicaoAtivaPorContexto, contexto)
        this.setLinhas(contexto, [])
        definirCarregandoDocumentoContexto(this.carregandoPorContexto, contexto, false)
        return
      }

      const queryParams: { recebido?: boolean; status?: string } = {}
      if (recebido !== undefined) {
        queryParams.recebido = recebido
      }
      if (tipoPasta === 'arquivados') {
        queryParams.status = 'ARQUIVADO'
      }

      await executarRequisicaoRecente({
        requisicoesAtivasPorEscopo: this.requisicaoAtivaPorContexto,
        escopo: contexto,
        aoIniciar: () => definirCarregandoDocumentoContexto(this.carregandoPorContexto, contexto, true),
        executar: () => (
          tipoPasta === 'enviados'
            ? buscarDocumentosEnviados(String(unidadeId))
            : buscarDocumentos(String(unidadeId), queryParams)
        ),
        aoSucesso: (linhas) => {
          this.setLinhas(contexto, linhas as DocumentoPastaLinha[])
        },
        aoFinalizar: () => definirCarregandoDocumentoContexto(this.carregandoPorContexto, contexto, false),
      })
    },
  },
})
