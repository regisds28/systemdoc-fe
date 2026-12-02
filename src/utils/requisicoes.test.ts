import { describe, expect, it, vi } from 'vitest'

import {
  executarRequisicaoRecente,
  iniciarRequisicaoRecente,
} from './requisicoes'

function createDeferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void

  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })

  return { promise, resolve, reject }
}

describe('requisicoes utils', () => {
  it('aplica apenas o resultado da requisição mais recente para o mesmo escopo', async () => {
    const requisicoesAtivasPorEscopo: Record<string, number> = {}
    const primeiraResposta = createDeferred<string>()
    const segundaResposta = createDeferred<string>()
    const aoSucesso = vi.fn()

    const primeiraExecucao = executarRequisicaoRecente({
      requisicoesAtivasPorEscopo,
      escopo: 'painel',
      executar: () => primeiraResposta.promise,
      aoSucesso,
    })

    const segundaExecucao = executarRequisicaoRecente({
      requisicoesAtivasPorEscopo,
      escopo: 'painel',
      executar: () => segundaResposta.promise,
      aoSucesso,
    })

    segundaResposta.resolve('novo')
    primeiraResposta.resolve('antigo')

    await segundaExecucao
    await primeiraExecucao

    expect(aoSucesso).toHaveBeenCalledTimes(1)
    expect(aoSucesso).toHaveBeenCalledWith('novo')
  })

  it('permite invalidar uma requisição antiga ao iniciar uma nova limpeza de escopo', async () => {
    const requisicoesAtivasPorEscopo: Record<string, number> = {}
    const respostaPendente = createDeferred<string>()
    const aoSucesso = vi.fn()

    const execucao = executarRequisicaoRecente({
      requisicoesAtivasPorEscopo,
      escopo: 'area:u-1',
      executar: () => respostaPendente.promise,
      aoSucesso,
    })

    iniciarRequisicaoRecente(requisicoesAtivasPorEscopo, 'area:u-1')
    respostaPendente.resolve('antigo')

    await execucao

    expect(aoSucesso).not.toHaveBeenCalled()
  })
})
