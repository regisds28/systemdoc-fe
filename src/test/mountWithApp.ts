import { createPinia, setActivePinia, type Pinia } from 'pinia'
import { Notify, Quasar } from 'quasar'
import { defineComponent, type Component } from 'vue'
import {
  createMemoryHistory,
  createRouter,
  type RouteRecordRaw,
  type Router,
} from 'vue-router'
import {
  mount,
  shallowMount,
  type MountingOptions,
  type VueWrapper,
} from '@vue/test-utils'

const DefaultRouteComponent = defineComponent({
  name: 'DefaultRouteComponent',
  template: '<div />',
})

type TestPlugin = NonNullable<NonNullable<MountingOptions<unknown>['global']>['plugins']>[number]

export interface MountWithAppOptions extends MountingOptions<unknown> {
  pinia?: Pinia;
  router?: Router;
  routes?: RouteRecordRaw[];
  initialRoute?: string;
}

export function createTestPinia(): Pinia {
  const pinia = createPinia()
  setActivePinia(pinia)
  return pinia
}

export function createTestRouter(routes: RouteRecordRaw[] = []): Router {
  return createRouter({
    history: createMemoryHistory(),
    routes: routes.length > 0
      ? routes
      : [
        {
          path: '/',
          name: 'test-root',
          component: DefaultRouteComponent,
        },
      ],
  })
}

async function buildAppPlugins(options: MountWithAppOptions) {
  const pinia = options.pinia ?? createTestPinia()
  const router = options.router ?? createTestRouter(options.routes)

  if (options.initialRoute) {
    await router.push(options.initialRoute)
  } else if (router.currentRoute.value.fullPath === '/') {
    await router.push('/')
  }

  await router.isReady()

  const basePlugins: TestPlugin[] = [
    [Quasar, { plugins: { Notify } }],
    pinia,
    router,
  ]
  const customPlugins = options.global?.plugins ?? []

  return {
    pinia,
    router,
    plugins: [...basePlugins, ...customPlugins],
  }
}

async function mountWithRenderer(
  renderer: typeof mount | typeof shallowMount,
  component: Component,
  options: MountWithAppOptions = {},
): Promise<VueWrapper> {
  const { plugins } = await buildAppPlugins(options)

  return renderer(component, {
    ...options,
    global: {
      ...options.global,
      plugins,
    },
  })
}

export async function mountWithApp(
  component: Component,
  options: MountWithAppOptions = {},
): Promise<VueWrapper> {
  return mountWithRenderer(mount, component, options)
}

export async function shallowMountWithApp(
  component: Component,
  options: MountWithAppOptions = {},
): Promise<VueWrapper> {
  return mountWithRenderer(shallowMount, component, options)
}
