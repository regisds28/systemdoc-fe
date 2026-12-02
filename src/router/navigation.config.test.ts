import { describe, expect, it } from 'vitest'

import {
  getNavigationByRouteName,
  resolveNavigationTarget,
  unidadeScopedNavigationItems,
} from './navigation.config'

describe('navigation config', () => {
  it('mantém a ordem operacional correta na barra lateral', () => {
    expect(unidadeScopedNavigationItems.map((item) => item.label)).toEqual([
      'A Receber',
      'Área de Trabalho',
      'Enviados',
      'Arquivados',
    ])
  })

  it('resolve rotas de pastas com unidade e bloqueia quando a unidade não existe', () => {
    expect(resolveNavigationTarget('enviados')).toBeNull()
    expect(resolveNavigationTarget('enviados', { unidadeId: 'u-1' })).toEqual({
      name: 'enviados',
      params: { unidadeId: 'u-1' },
    })
  })

  it('expõe o contrato esperado das rotas de pasta por nome', () => {
    expect(getNavigationByRouteName('a-receber')?.pageProps).toMatchObject({
      title: 'A Receber',
      tipoPasta: 'documentos',
      recebido: false,
    })
    expect(getNavigationByRouteName('enviados')?.pageProps).toMatchObject({
      title: 'Enviados',
      tipoPasta: 'enviados',
      recebido: true,
    })
    expect(getNavigationByRouteName('arquivados')?.pageProps).toMatchObject({
      title: 'Arquivados',
      tipoPasta: 'arquivados',
      recebido: true,
    })
  })
})
