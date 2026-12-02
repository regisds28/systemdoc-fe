import { describe, expect, it } from 'vitest'

import { getErrorMessage } from './error'

describe('getErrorMessage', () => {
  it('prioriza detail de problem+json quando disponível', () => {
    const message = getErrorMessage({
      response: {
        data: {
          detail: 'Falha de contrato',
        },
      },
      message: 'Erro genérico',
    }, 'Fallback')

    expect(message).toBe('Falha de contrato')
  })

  it('usa message do erro quando detail não existe', () => {
    expect(getErrorMessage(new Error('Erro genérico'), 'Fallback')).toBe('Erro genérico')
  })

  it('retorna fallback quando não encontra mensagem útil', () => {
    expect(getErrorMessage(null, 'Fallback')).toBe('Fallback')
  })
})
