import { defineStore } from 'pinia'
import type { BreadcrumbItem } from '../types/ui'

export interface InterfaceState {
  modoEscuro: boolean;
  barraLateralAberta: boolean;
  breadcrumbs: BreadcrumbItem[];
}

export const useInterfaceStore = defineStore('ui', {
  state: (): InterfaceState => ({
    modoEscuro: false,
    barraLateralAberta: true,
    breadcrumbs: [],
  }),
  actions: {
    alternarModoEscuro() {
      this.modoEscuro = !this.modoEscuro
    },
    alternarBarraLateral() {
      this.barraLateralAberta = !this.barraLateralAberta
    },
    definirBreadcrumbs(items: BreadcrumbItem[]) {
      this.breadcrumbs = items
    },
  },
})
