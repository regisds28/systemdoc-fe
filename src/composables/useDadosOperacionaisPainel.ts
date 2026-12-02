import { ref, type Ref } from 'vue'

import { buscarDocumentos, buscarDocumentosEnviados } from '../services/documentosService'
import { getErrorMessage } from '../services/api/error'
import type { DocumentoLinha } from '../types/models'
import { mensagensErro } from '../utils/notificacoes'
import { executarRequisicaoRecente, iniciarRequisicaoRecente } from '../utils/requisicoes'

interface UseDadosOperacionaisPainelOptions {
  unidadeId: Ref<string | null | undefined>;
}

interface UseDadosOperacionaisPainelReturn {
  carregandoDadosOperacionais: Ref<boolean>;
  erroOperacional: Ref<string>;
  linhasAreaTrabalho: Ref<DocumentoLinha[]>;
  linhasAReceber: Ref<DocumentoLinha[]>;
  linhasEnviados: Ref<DocumentoLinha[]>;
  linhasArquivados: Ref<DocumentoLinha[]>;
  carregarDadosOperacionais: () => Promise<void>;
}

export function useDadosOperacionaisPainel({
  unidadeId,
}: UseDadosOperacionaisPainelOptions): UseDadosOperacionaisPainelReturn {
  const escopoPainelOperacional = 'painel-operacional'
  const requisicoesAtivasPorEscopo = ref<Record<string, number>>({})
  const carregandoDadosOperacionais = ref(false)
  const erroOperacional = ref('')
  const linhasAreaTrabalho = ref<DocumentoLinha[]>([])
  const linhasAReceber = ref<DocumentoLinha[]>([])
  const linhasEnviados = ref<DocumentoLinha[]>([])
  const linhasArquivados = ref<DocumentoLinha[]>([])

  async function carregarDadosOperacionais() {
    if (!unidadeId.value) {
      iniciarRequisicaoRecente(requisicoesAtivasPorEscopo.value, escopoPainelOperacional)
      linhasAreaTrabalho.value = []
      linhasAReceber.value = []
      linhasEnviados.value = []
      linhasArquivados.value = []
      carregandoDadosOperacionais.value = false
      erroOperacional.value = ''
      return
    }

    await executarRequisicaoRecente({
      requisicoesAtivasPorEscopo: requisicoesAtivasPorEscopo.value,
      escopo: escopoPainelOperacional,
      aoIniciar: () => {
        carregandoDadosOperacionais.value = true
        erroOperacional.value = ''
      },
      executar: () => Promise.all([
        buscarDocumentos(unidadeId.value!, { recebido: true }),
        buscarDocumentos(unidadeId.value!, { recebido: false }),
        buscarDocumentosEnviados(unidadeId.value!),
        buscarDocumentos(unidadeId.value!, { recebido: true, status: 'ARQUIVADO' }),
      ]),
      aoSucesso: ([areaTrabalho, aReceber, enviados, arquivados]) => {
        linhasAreaTrabalho.value = areaTrabalho
        linhasAReceber.value = aReceber
        linhasEnviados.value = enviados
        linhasArquivados.value = arquivados
      },
      aoErro: (error) => {
        linhasAreaTrabalho.value = []
        linhasAReceber.value = []
        linhasEnviados.value = []
        linhasArquivados.value = []
        erroOperacional.value = getErrorMessage(error, mensagensErro.carregarDadosOperacionais)
      },
      aoFinalizar: () => {
        carregandoDadosOperacionais.value = false
      },
    })
  }

  return {
    carregandoDadosOperacionais,
    erroOperacional,
    linhasAreaTrabalho,
    linhasAReceber,
    linhasEnviados,
    linhasArquivados,
    carregarDadosOperacionais,
  }
}
