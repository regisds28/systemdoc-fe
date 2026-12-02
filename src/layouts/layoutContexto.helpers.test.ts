import { describe, expect, it, vi } from 'vitest'

import { getNavigationByView } from '../router/navigation.config'
import { buildPageProps } from './layoutContexto.helpers'

const unidades = [
  {
    id: 'u-1',
    sigla: 'DGA',
    nome: 'Diretoria Geral',
    ativa: true,
    criadaEm: '2026-03-13T12:00:00Z',
  },
]

describe('layoutContexto helpers', () => {
  it('monta props do dashboard com contexto base e pasta atual', () => {
    const pageProps = buildPageProps({
      visaoAtual: 'dashboard',
      navegacaoAtual: getNavigationByView('dashboard'),
      unidades,
      idUnidadeAtual: 'u-1',
      siglaUnidadeAtual: 'DGA',
      pastaAtual: 'Dashboard',
      carregandoUnidades: false,
      salvandoUnidade: false,
      criarUnidadeAcao: null,
    })

    expect(pageProps).toMatchObject({
      unidades,
      unidadeId: 'u-1',
      unidadeLabel: 'DGA',
      pastaAtual: 'Dashboard',
    })
  })

  it('monta props da tela de unidades sem herdar contexto de unidade', () => {
    const criarUnidadeAcao = vi.fn()

    const pageProps = buildPageProps({
      visaoAtual: 'unidades',
      navegacaoAtual: getNavigationByView('unidades'),
      unidades,
      idUnidadeAtual: 'u-1',
      siglaUnidadeAtual: 'DGA',
      pastaAtual: 'Unidades',
      carregandoUnidades: true,
      salvandoUnidade: false,
      criarUnidadeAcao,
    })

    expect(pageProps).toEqual({
      unidades,
      loading: true,
      saving: false,
      criarUnidadeAcao,
    })
  })

  it('monta props da área de trabalho com sigla explícita', () => {
    const pageProps = buildPageProps({
      visaoAtual: 'area-trabalho',
      navegacaoAtual: getNavigationByView('area-trabalho'),
      unidades,
      idUnidadeAtual: 'u-1',
      siglaUnidadeAtual: 'DGA',
      pastaAtual: 'Área de Trabalho',
      carregandoUnidades: false,
      salvandoUnidade: false,
      criarUnidadeAcao: null,
    })

    expect(pageProps).toMatchObject({
      unidadeId: 'u-1',
      unidadeLabel: 'DGA',
      unidadeSigla: 'DGA',
    })
  })

  it('monta props corretos para as pastas operacionais', () => {
    const aReceber = buildPageProps({
      visaoAtual: 'a-receber',
      navegacaoAtual: getNavigationByView('a-receber'),
      unidades,
      idUnidadeAtual: 'u-1',
      siglaUnidadeAtual: 'DGA',
      pastaAtual: 'A Receber',
      carregandoUnidades: false,
      salvandoUnidade: false,
      criarUnidadeAcao: null,
    })

    const enviados = buildPageProps({
      visaoAtual: 'enviados',
      navegacaoAtual: getNavigationByView('enviados'),
      unidades,
      idUnidadeAtual: 'u-1',
      siglaUnidadeAtual: 'DGA',
      pastaAtual: 'Enviados',
      carregandoUnidades: false,
      salvandoUnidade: false,
      criarUnidadeAcao: null,
    })

    const arquivados = buildPageProps({
      visaoAtual: 'arquivados',
      navegacaoAtual: getNavigationByView('arquivados'),
      unidades,
      idUnidadeAtual: 'u-1',
      siglaUnidadeAtual: 'DGA',
      pastaAtual: 'Arquivados',
      carregandoUnidades: false,
      salvandoUnidade: false,
      criarUnidadeAcao: null,
    })

    expect(aReceber).toMatchObject({
      unidadeId: 'u-1',
      unidadeLabel: 'DGA',
      title: 'A Receber',
      tipoPasta: 'documentos',
      recebido: false,
    })
    expect(enviados).toMatchObject({
      unidadeId: 'u-1',
      unidadeLabel: 'DGA',
      title: 'Enviados',
      tipoPasta: 'enviados',
      recebido: true,
    })
    expect(arquivados).toMatchObject({
      unidadeId: 'u-1',
      unidadeLabel: 'DGA',
      title: 'Arquivados',
      tipoPasta: 'arquivados',
      recebido: true,
    })
  })
})
