import { describe, expect, it } from 'vitest'

import BarraContexto from './BarraContexto.vue'
import { mountWithApp } from '../test/mountWithApp'

describe('BarraContexto', () => {
  it('renderiza breadcrumbs e emite a visão selecionada nos atalhos', async () => {
    const wrapper = await mountWithApp(BarraContexto, {
      props: {
        dark: true,
        breadcrumbs: [
          { label: 'Painel', icon: 'dashboard' },
          { label: 'Área de Trabalho', icon: 'folder' },
        ],
      },
    })

    expect(wrapper.classes()).toContain('toolbar-dark')
    expect(wrapper.text()).toContain('Painel')
    expect(wrapper.text()).toContain('Área de Trabalho')
    expect(wrapper.text()).toContain('Dashboard')
    expect(wrapper.text()).toContain('Unidades Tramitadoras')

    const botoes = wrapper.findAll('button')
    await botoes[0].trigger('click')
    await botoes[1].trigger('click')

    expect(wrapper.emitted('selecionar-visao')).toEqual([
      ['dashboard'],
      ['unidades'],
    ])
  })
})
