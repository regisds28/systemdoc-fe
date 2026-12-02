import { describe, expect, it } from 'vitest'

import { criarColunasPastaDocumentos } from './pastaDocumentos'

describe('pastaDocumentos constants', () => {
  it('exibe a coluna de ações apenas na pasta A Receber', () => {
    const colunasAReceber = criarColunasPastaDocumentos('documentos', false)
    const colunasEnviados = criarColunasPastaDocumentos('enviados', false)
    const colunasArquivados = criarColunasPastaDocumentos('arquivados', false)

    expect(colunasAReceber.some((coluna) => coluna.name === 'acoes')).toBe(true)
    expect(colunasEnviados.some((coluna) => coluna.name === 'acoes')).toBe(false)
    expect(colunasArquivados.some((coluna) => coluna.name === 'acoes')).toBe(false)
  })
})
