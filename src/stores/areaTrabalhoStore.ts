import { defineStore } from 'pinia'

import { buscarDocumentos } from '../services/documentosService'
import { normalizarDocumentoApi, normalizarListaDocumentosApi } from '../utils/documentos'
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
import type { DocumentoAreaTrabalhoLinha } from '../types/models'

export interface AreaTrabalhoUiContext {
  idsSelecionados: string[];
  modalNovoDocumento: boolean;
  modalTramitar: boolean;
  modalAssinar: boolean;
  modalCancelarAssinatura: boolean;
  modalArquivar: boolean;
  modalEditar: boolean;
  idDocumentoTramitar: string | null;
  idsAssinando: string[];
  idsCancelandoAssinatura: string[];
  idsArquivando: string[];
  idDocumentoEditando: string | null;
}

function criarUiInicial(): AreaTrabalhoUiContext {
  return {
    idsSelecionados: [],
    modalNovoDocumento: false,
    modalTramitar: false,
    modalAssinar: false,
    modalCancelarAssinatura: false,
    modalArquivar: false,
    modalEditar: false,
    idDocumentoTramitar: null,
    idsAssinando: [],
    idsCancelandoAssinatura: [],
    idsArquivando: [],
    idDocumentoEditando: null,
  }
}

export interface AreaTrabalhoState {
  filtrosPorContexto: DocumentoContextoState<DocumentoAreaTrabalhoLinha>['filtrosPorContexto'];
  linhasPorContexto: DocumentoContextoState<DocumentoAreaTrabalhoLinha>['linhasPorContexto'];
  carregandoPorContexto: DocumentoContextoState<DocumentoAreaTrabalhoLinha>['carregandoPorContexto'];
  requisicaoAtivaPorContexto: DocumentoContextoState<DocumentoAreaTrabalhoLinha>['requisicaoAtivaPorContexto'];
  uiPorContexto: Record<string, AreaTrabalhoUiContext>;
}

export const useAreaTrabalhoStore = defineStore('area-trabalho', {
  state: (): AreaTrabalhoState => ({
    ...criarEstadoDocumentosContexto<DocumentoAreaTrabalhoLinha>(),
    uiPorContexto: {},
  }),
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
    garantirUi(contexto: string) {
      if (!this.uiPorContexto[contexto]) {
        this.uiPorContexto[contexto] = criarUiInicial()
      }
    },
    getUi(contexto: string): AreaTrabalhoUiContext {
      this.garantirUi(contexto)
      return this.uiPorContexto[contexto]
    },
    setUi(contexto: string, payload: Partial<AreaTrabalhoUiContext>) {
      this.garantirUi(contexto)
      this.uiPorContexto[contexto] = {
        ...this.uiPorContexto[contexto],
        ...payload,
      }
    },
    setLinhas(contexto: string, linhas: DocumentoAreaTrabalhoLinha[]) {
      definirLinhasDocumentoContexto(
        this.linhasPorContexto,
        contexto,
        normalizarListaDocumentosApi(linhas) as DocumentoAreaTrabalhoLinha[],
      )
    },
    atualizarLinhaPorDocumentoId(
      contexto: string,
      documentoId: string | number,
      payload: Partial<DocumentoAreaTrabalhoLinha>,
    ) {
      const linhas = this.linhasPorContexto[contexto] || []
      const { origem: _origem, ...payloadSemOrigem } = payload

      this.linhasPorContexto[contexto] = linhas.map((item) => (
        item.documentoId === documentoId
          ? normalizarDocumentoApi({ ...item, ...payloadSemOrigem }) as DocumentoAreaTrabalhoLinha
          : item
      ))
    },
    async carregarDocumentos(params: { contexto: string; unidadeId: string | number }) {
      const { contexto, unidadeId } = params

      if (!unidadeId) {
        iniciarRequisicaoRecente(this.requisicaoAtivaPorContexto, contexto)
        this.setLinhas(contexto, [])
        definirCarregandoDocumentoContexto(this.carregandoPorContexto, contexto, false)
        return
      }

      await executarRequisicaoRecente({
        requisicoesAtivasPorEscopo: this.requisicaoAtivaPorContexto,
        escopo: contexto,
        aoIniciar: () => definirCarregandoDocumentoContexto(this.carregandoPorContexto, contexto, true),
        executar: () => buscarDocumentos(String(unidadeId)),
        aoSucesso: (linhas) => {
          this.setLinhas(contexto, linhas as DocumentoAreaTrabalhoLinha[])
        },
        aoFinalizar: () => definirCarregandoDocumentoContexto(this.carregandoPorContexto, contexto, false),
      })
    },
  },
})
