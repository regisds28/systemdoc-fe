import type { DocumentoStatus } from '../types/models'

export interface FiltrosDocumentoContexto {
  protocolo: string;
  titulo: string;
  tipo: string | null;
  status: DocumentoStatus;
}

export interface DocumentoContextoState<TLinha> {
  filtrosPorContexto: Record<string, FiltrosDocumentoContexto>;
  linhasPorContexto: Record<string, TLinha[]>;
  carregandoPorContexto: Record<string, boolean>;
  requisicaoAtivaPorContexto: Record<string, number>;
}

export function criarFiltrosDocumentoIniciais(): FiltrosDocumentoContexto {
  return {
    protocolo: '',
    titulo: '',
    tipo: null,
    status: null,
  }
}

export function criarEstadoDocumentosContexto<TLinha>(): DocumentoContextoState<TLinha> {
  return {
    filtrosPorContexto: {},
    linhasPorContexto: {},
    carregandoPorContexto: {},
    requisicaoAtivaPorContexto: {},
  }
}

export function garantirFiltrosDocumentoContexto(
  filtrosPorContexto: Record<string, FiltrosDocumentoContexto>,
  contexto: string,
): FiltrosDocumentoContexto {
  if (!filtrosPorContexto[contexto]) {
    filtrosPorContexto[contexto] = criarFiltrosDocumentoIniciais()
  }

  return filtrosPorContexto[contexto]
}

export function atualizarFiltrosDocumentoContexto(
  filtrosPorContexto: Record<string, FiltrosDocumentoContexto>,
  contexto: string,
  payload: Partial<FiltrosDocumentoContexto>,
): FiltrosDocumentoContexto {
  const filtrosAtuais = garantirFiltrosDocumentoContexto(filtrosPorContexto, contexto)

  filtrosPorContexto[contexto] = {
    ...filtrosAtuais,
    ...payload,
  }

  return filtrosPorContexto[contexto]
}

export function definirLinhasDocumentoContexto<TLinha>(
  linhasPorContexto: Record<string, TLinha[]>,
  contexto: string,
  linhas: TLinha[],
): TLinha[] {
  linhasPorContexto[contexto] = linhas
  return linhasPorContexto[contexto]
}

export function definirCarregandoDocumentoContexto(
  carregandoPorContexto: Record<string, boolean>,
  contexto: string,
  carregando: boolean,
): boolean {
  carregandoPorContexto[contexto] = carregando
  return carregandoPorContexto[contexto]
}
