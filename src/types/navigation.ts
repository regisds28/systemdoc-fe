import type { PayloadCriarUnidade } from './actions'
import type { Unidade } from './models'

export type VisaoNavegacao =
  | 'dashboard'
  | 'unidades'
  | 'a-receber'
  | 'area-trabalho'
  | 'enviados'
  | 'arquivados'

export type NomeRotaNavegacao =
  | 'painel'
  | 'unidades'
  | 'a-receber'
  | 'area-trabalho'
  | 'enviados'
  | 'arquivados'

export type PastaTipo = 'documentos' | 'enviados' | 'arquivados'

export interface BasePageContextProps {
  unidades: Unidade[];
  unidadeId: string | null;
  unidadeLabel: string;
}

export interface DashboardPageProps extends BasePageContextProps {
  pastaAtual: string;
}

export interface UnidadesPageProps {
  unidades: Unidade[];
  loading: boolean;
  saving: boolean;
  criarUnidadeAcao: ((payload: PayloadCriarUnidade) => Promise<unknown>) | null;
}

export interface AreaTrabalhoPageProps extends BasePageContextProps {
  unidadeSigla: string;
}

export interface AReceberPageProps {
  title: 'A Receber';
  tipoPasta: 'documentos';
  recebido: false;
}

export interface EnviadosPageProps {
  title: 'Enviados';
  tipoPasta: 'enviados';
  recebido: true;
}

export interface ArquivadosPageProps {
  title: 'Arquivados';
  tipoPasta: 'arquivados';
  recebido: true;
}

export type PastaPageProps =
  | AReceberPageProps
  | EnviadosPageProps
  | ArquivadosPageProps

export type LayoutPageProps =
  | DashboardPageProps
  | UnidadesPageProps
  | AreaTrabalhoPageProps
  | (BasePageContextProps & PastaPageProps)
