import type { PayloadCriarUnidade } from '../types/actions'
import type { NavigationConfigEntry } from '../router/navigation.config'
import type { LayoutPageProps, PastaPageProps, VisaoNavegacao } from '../types/navigation'
import type { Unidade } from '../types/models'

interface BuildPagePropsOptions {
  visaoAtual: VisaoNavegacao;
  navegacaoAtual: NavigationConfigEntry | null;
  unidades: Unidade[];
  idUnidadeAtual: string | null;
  siglaUnidadeAtual: string;
  pastaAtual: string;
  carregandoUnidades: boolean;
  salvandoUnidade: boolean;
  criarUnidadeAcao: ((payload: PayloadCriarUnidade) => Promise<unknown>) | null;
}

export function buildPageProps({
  visaoAtual,
  navegacaoAtual,
  unidades,
  idUnidadeAtual,
  siglaUnidadeAtual,
  pastaAtual,
  carregandoUnidades,
  salvandoUnidade,
  criarUnidadeAcao,
}: BuildPagePropsOptions): LayoutPageProps {
  const baseProps = {
    unidades,
    unidadeId: idUnidadeAtual,
    unidadeLabel: siglaUnidadeAtual,
  }

  if (visaoAtual === 'dashboard') {
    return {
      ...baseProps,
      pastaAtual,
    }
  }

  if (visaoAtual === 'unidades') {
    return {
      unidades,
      loading: carregandoUnidades,
      saving: salvandoUnidade,
      criarUnidadeAcao,
    }
  }

  if (visaoAtual === 'area-trabalho') {
    return {
      ...baseProps,
      unidadeSigla: siglaUnidadeAtual,
    }
  }

  if (navegacaoAtual?.pageProps) {
    return {
      ...baseProps,
      ...(navegacaoAtual.pageProps as PastaPageProps),
    }
  }

  throw new Error(`Configuração de navegação ausente para a visão "${visaoAtual}".`)
}
