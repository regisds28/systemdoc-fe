import { navigationConfig } from './navigation.config'

const componentByView = {
  'dashboard': () => import('../pages/PaginaPainel.vue'),
  'unidades': () => import('../pages/PaginaUnidades.vue'),
  'area-trabalho': () => import('../pages/PaginaAreaTrabalho.vue'),
  'a-receber': () => import('../pages/PaginaPastaDocumentos.vue'),
  'enviados': () => import('../pages/PaginaPastaDocumentos.vue'),
  'arquivados': () => import('../pages/PaginaPastaDocumentos.vue'),
}

const childRoutes = navigationConfig.map((item) => ({
  path: item.routePath,
  name: item.routeName,
  component: componentByView[item.visao],
  meta: { visao: item.visao },
}))

const routes = [
  {
    path: '/',
    component: () => import('../layouts/LayoutContexto.vue'),
    children: [
      {
        path: '',
        redirect: '/painel',
      },
      ...childRoutes,
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/painel',
  },
]

export default routes
