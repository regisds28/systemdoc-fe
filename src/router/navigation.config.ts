import type {
  AReceberPageProps,
  ArquivadosPageProps,
  EnviadosPageProps,
  NomeRotaNavegacao,
  VisaoNavegacao,
} from '../types/navigation'

interface NavigationSidebarConfig {
  icon: string;
  iconColor: string;
}

interface BaseNavigationConfigEntry<
  TVisao extends VisaoNavegacao,
  TRouteName extends NomeRotaNavegacao,
  TPageProps,
> {
  visao: TVisao;
  label: string;
  routeName: TRouteName;
  routePath: string;
  requiresUnidade: boolean;
  pageProps: TPageProps;
  sidebar?: NavigationSidebarConfig;
}

type DashboardNavigationConfigEntry = BaseNavigationConfigEntry<'dashboard', 'painel', null> & {
  requiresUnidade: false;
  sidebar?: never;
}

type UnidadesNavigationConfigEntry = BaseNavigationConfigEntry<'unidades', 'unidades', null> & {
  requiresUnidade: false;
  sidebar?: never;
}

type AreaTrabalhoNavigationConfigEntry = BaseNavigationConfigEntry<'area-trabalho', 'area-trabalho', null> & {
  requiresUnidade: true;
  sidebar: NavigationSidebarConfig;
}

type AReceberNavigationConfigEntry = BaseNavigationConfigEntry<'a-receber', 'a-receber', AReceberPageProps> & {
  requiresUnidade: true;
  sidebar: NavigationSidebarConfig;
}

type EnviadosNavigationConfigEntry = BaseNavigationConfigEntry<'enviados', 'enviados', EnviadosPageProps> & {
  requiresUnidade: true;
  sidebar: NavigationSidebarConfig;
}

type ArquivadosNavigationConfigEntry = BaseNavigationConfigEntry<'arquivados', 'arquivados', ArquivadosPageProps> & {
  requiresUnidade: true;
  sidebar: NavigationSidebarConfig;
}

export type NavigationConfigEntry =
  | DashboardNavigationConfigEntry
  | UnidadesNavigationConfigEntry
  | AreaTrabalhoNavigationConfigEntry
  | AReceberNavigationConfigEntry
  | EnviadosNavigationConfigEntry
  | ArquivadosNavigationConfigEntry

export type UnidadeScopedNavigationConfigEntry = Extract<NavigationConfigEntry, { requiresUnidade: true }>

export const navigationConfig: NavigationConfigEntry[] = [
  {
    visao: 'dashboard',
    label: 'Dashboard',
    routeName: 'painel',
    routePath: 'painel',
    requiresUnidade: false,
    pageProps: null,
  },
  {
    visao: 'unidades',
    label: 'Unidades Tramitadoras',
    routeName: 'unidades',
    routePath: 'unidades',
    requiresUnidade: false,
    pageProps: null,
  },
  {
    visao: 'a-receber',
    label: 'A Receber',
    routeName: 'a-receber',
    routePath: 'unidades/:unidadeId/a-receber',
    requiresUnidade: true,
    pageProps: {
      title: 'A Receber',
      tipoPasta: 'documentos',
      recebido: false,
    },
    sidebar: {
      icon: 'folder',
      iconColor: '#1976D2',
    },
  },
  {
    visao: 'area-trabalho',
    label: 'Área de Trabalho',
    routeName: 'area-trabalho',
    routePath: 'unidades/:unidadeId/area-trabalho',
    requiresUnidade: true,
    pageProps: null,
    sidebar: {
      icon: 'folder',
      iconColor: '#7B1FA2',
    },
  },
  {
    visao: 'enviados',
    label: 'Enviados',
    routeName: 'enviados',
    routePath: 'unidades/:unidadeId/enviados',
    requiresUnidade: true,
    pageProps: {
      title: 'Enviados',
      tipoPasta: 'enviados',
      recebido: true,
    },
    sidebar: {
      icon: 'folder',
      iconColor: '#2E7D32',
    },
  },
  {
    visao: 'arquivados',
    label: 'Arquivados',
    routeName: 'arquivados',
    routePath: 'unidades/:unidadeId/arquivados',
    requiresUnidade: true,
    pageProps: {
      title: 'Arquivados',
      tipoPasta: 'arquivados',
      recebido: true,
    },
    sidebar: {
      icon: 'folder',
      iconColor: '#F9A825',
    },
  },
]

const navigationByView = Object.fromEntries(
  navigationConfig.map((item) => [item.visao, item]),
) as Record<VisaoNavegacao, NavigationConfigEntry>

const navigationByRouteName = Object.fromEntries(
  navigationConfig.map((item) => [item.routeName, item]),
) as Record<NomeRotaNavegacao, NavigationConfigEntry>

export const unidadeScopedNavigationItems = navigationConfig.filter(
  (item): item is UnidadeScopedNavigationConfigEntry => item.requiresUnidade && !!item.sidebar,
)

export function getNavigationByView<TVisao extends VisaoNavegacao>(
  visao?: TVisao | null,
): Extract<NavigationConfigEntry, { visao: TVisao }> | null {
  if (!visao) {
    return null
  }

  return (navigationByView[visao] as Extract<NavigationConfigEntry, { visao: TVisao }>) || null
}

export function getNavigationByRouteName<TRouteName extends NomeRotaNavegacao>(
  routeName?: TRouteName | null,
): Extract<NavigationConfigEntry, { routeName: TRouteName }> | null {
  if (!routeName) {
    return null
  }

  return (navigationByRouteName[routeName] as Extract<NavigationConfigEntry, { routeName: TRouteName }>) || null
}

export function resolveNavigationTarget(
  visao: VisaoNavegacao,
  options: { unidadeId?: string | number | null } = {},
): { name: NomeRotaNavegacao; params?: { unidadeId: string } } | null {
  const item = getNavigationByView(visao)
  if (!item) {
    return null
  }

  if (!item.requiresUnidade) {
    return { name: item.routeName }
  }

  if (!options.unidadeId) {
    return null
  }

  return {
    name: item.routeName,
    params: { unidadeId: String(options.unidadeId) },
  }
}
