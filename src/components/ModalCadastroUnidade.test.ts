import { describe, expect, it } from 'vitest'

import ModalCadastroUnidade from './ModalCadastroUnidade.vue'
import { mountWithApp } from '../test/mountWithApp'

function findButtonByText(buttons: ReturnType<Awaited<ReturnType<typeof mountWithApp>>['findAll']>, label: string) {
  const button = buttons.find((item) => item.text().includes(label))
  if (!button) {
    throw new Error(`Botão "${label}" não encontrado.`)
  }

  return button
}

describe('ModalCadastroUnidade', () => {
  it('desabilita o envio enquanto o formulário estiver incompleto', async () => {
    const wrapper = await mountWithApp(ModalCadastroUnidade, {
      attachTo: document.body,
      props: {
        modelValue: true,
      },
    })

    const botaoSalvar = findButtonByText(wrapper.findAll('button'), 'Salvar')

    expect(botaoSalvar.attributes('disabled')).toBeDefined()

    const inputs = wrapper.findAll('input')
    await inputs[0].setValue('DCO')
    await inputs[1].setValue('Diretoria de Comunicação')

    expect(botaoSalvar.attributes('disabled')).toBeUndefined()
  })

  it('emite payload normalizado ao confirmar o cadastro', async () => {
    const wrapper = await mountWithApp(ModalCadastroUnidade, {
      attachTo: document.body,
      props: {
        modelValue: true,
      },
    })

    const inputs = wrapper.findAll('input')
    await inputs[0].setValue('  DCO  ')
    await inputs[1].setValue('  Diretoria de Comunicação  ')

    await findButtonByText(wrapper.findAll('button'), 'Salvar').trigger('click')

    expect(wrapper.emitted('confirm')).toEqual([
      [
        {
          sigla: 'DCO',
          nome: 'Diretoria de Comunicação',
        },
      ],
    ])
  })
})
