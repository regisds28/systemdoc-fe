import type { Page, Route } from '@playwright/test'

type UnidadeState = {
  id: string;
  sigla: string;
  nome: string;
  ativa: boolean;
  criadaEm: string;
}

type DocumentoState = {
  documentoId: string;
  protocolo: string;
  titulo: string;
  tipo: string;
  conteudo: string;
  status: 'ATIVO' | 'ARQUIVADO';
  situacaoTramitacaoAtual: string | null;
  minuta: boolean;
  unidadeAtualId: string;
  criadoEm: string;
  emTransitoPara: string | null;
}

type TramitacaoState = {
  id: string;
  documentoId: string;
  unidadeOrigemId: string;
  unidadeDestinoId: string;
  despachante: string | null;
  despacho: string | null;
  statusRecebimento: 'PENDENTE_RECEBIMENTO' | 'RECEBIDA' | 'RECUSADA';
  tramitadoEm: string;
  recebidoEm: string | null;
  recusadoEm: string | null;
  justificativaRecusa: string | null;
}

interface InstallApiMockOptions {
  failCreateUnit?: boolean;
}

interface ApiMockState {
  getLastCreatedDocumentId: () => string | null;
}

const API_ORIGIN = 'http://localhost:8080'

function criarRespostaJson(route: Route, body: unknown, status = 200) {
  return route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  })
}

export async function installApiMock(
  page: Page,
  options: InstallApiMockOptions = {},
): Promise<ApiMockState> {
  const unidades: UnidadeState[] = [
    {
      id: '1',
      sigla: 'DCO',
      nome: 'Diretoria de Comunicação',
      ativa: true,
      criadaEm: '2026-03-13T10:00:00Z',
    },
    {
      id: '2',
      sigla: 'DGS',
      nome: 'Diretoria de Gestão',
      ativa: true,
      criadaEm: '2026-03-13T10:10:00Z',
    },
  ]

  const documentos: DocumentoState[] = []
  const tramitacoes: TramitacaoState[] = []

  let contadorDocumento = 0
  let contadorTramitacao = 0
  let ultimoDocumentoCriadoId: string | null = null

  await page.route('**/*', async (route) => {
    const request = route.request()
    const url = new URL(request.url())

    if (url.origin !== API_ORIGIN) {
      await route.continue()
      return
    }

    if (request.method() === 'GET' && url.pathname === '/unidades-tramitadoras') {
      await criarRespostaJson(route, {
        content: unidades,
        page: 0,
        size: 100,
        totalElements: unidades.length,
        totalPages: 1,
      })
      return
    }

    if (request.method() === 'POST' && url.pathname === '/unidades-tramitadoras') {
      if (options.failCreateUnit) {
        await criarRespostaJson(route, { detail: 'Sigla já cadastrada.' }, 400)
        return
      }

      const body = await request.postDataJSON() as { sigla: string; nome: string }
      const novaUnidade = {
        id: String(unidades.length + 1),
        sigla: body.sigla.trim(),
        nome: body.nome.trim(),
        ativa: true,
        criadaEm: '2026-03-13T12:00:00Z',
      }

      unidades.unshift(novaUnidade)
      await criarRespostaJson(route, novaUnidade, 201)
      return
    }

    const ativosMatch = url.pathname.match(/^\/documentos\/unidades\/([^/]+)\/ativos$/)
    if (request.method() === 'GET' && ativosMatch) {
      const unidadeId = ativosMatch[1]
      const ativos = documentos
        .filter((item) => item.unidadeAtualId === unidadeId)
        .filter((item) => item.emTransitoPara === null)
        .filter((item) => item.status !== 'ARQUIVADO')
        .map((item) => ({
          documentoId: item.documentoId,
          protocolo: item.protocolo,
          titulo: item.titulo,
          tipo: item.tipo,
          status: item.status,
          conteudo: item.conteudo,
          situacaoTramitacaoAtual: item.situacaoTramitacaoAtual,
          minuta: item.minuta,
          unidadeAtualId: item.unidadeAtualId,
          criadoEm: item.criadoEm,
        }))

      await criarRespostaJson(route, ativos)
      return
    }

    const pendentesMatch = url.pathname.match(/^\/documentos\/unidades\/([^/]+)\/pendentes-recebimento$/)
    if (request.method() === 'GET' && pendentesMatch) {
      const unidadeId = pendentesMatch[1]
      const pendentes = tramitacoes
        .filter((item) => item.unidadeDestinoId === unidadeId)
        .filter((item) => item.statusRecebimento === 'PENDENTE_RECEBIMENTO')
        .map((tramitacao) => {
          const documento = documentos.find((item) => item.documentoId === tramitacao.documentoId)
          if (!documento) {
            return null
          }

          return {
            tramitacaoId: tramitacao.id,
            documentoId: documento.documentoId,
            protocolo: documento.protocolo,
            titulo: documento.titulo,
            tipo: documento.tipo,
            status: documento.status,
          }
        })
        .filter(Boolean)

      await criarRespostaJson(route, pendentes)
      return
    }

    const detalheMatch = url.pathname.match(/^\/documentos\/([^/]+)$/)
    if (request.method() === 'GET' && detalheMatch) {
      const documento = documentos.find((item) => item.documentoId === detalheMatch[1])
      if (!documento) {
        await criarRespostaJson(route, { detail: 'Documento não encontrado.' }, 404)
        return
      }

      await criarRespostaJson(route, {
        documentoId: documento.documentoId,
        protocolo: documento.protocolo,
        titulo: documento.titulo,
        tipo: documento.tipo,
        conteudo: documento.conteudo,
        status: documento.status,
        situacaoTramitacaoAtual: documento.situacaoTramitacaoAtual,
        minuta: documento.minuta,
        unidadeAtualId: documento.unidadeAtualId,
        criadoEm: documento.criadoEm,
      })
      return
    }

    if (request.method() === 'POST' && url.pathname === '/documentos') {
      const body = await request.postDataJSON() as {
        unidadeAtualId: string;
        protocolo: string;
        titulo: string;
        tipo: string;
        conteudo: string;
      }

      contadorDocumento += 1
      const documentoId = `doc-created-${contadorDocumento}`
      ultimoDocumentoCriadoId = documentoId

      const novoDocumento: DocumentoState = {
        documentoId,
        protocolo: body.protocolo.trim(),
        titulo: body.titulo.trim(),
        tipo: body.tipo,
        conteudo: body.conteudo.trim(),
        status: 'ATIVO',
        situacaoTramitacaoAtual: null,
        minuta: true,
        unidadeAtualId: body.unidadeAtualId,
        criadoEm: '2026-03-13T12:30:00Z',
        emTransitoPara: null,
      }

      documentos.unshift(novoDocumento)

      await criarRespostaJson(route, {
        documentoId,
        protocolo: novoDocumento.protocolo,
        titulo: novoDocumento.titulo,
        tipo: novoDocumento.tipo,
        conteudo: novoDocumento.conteudo,
        status: novoDocumento.status,
        situacaoTramitacaoAtual: null,
        minuta: true,
        unidadeAtualId: novoDocumento.unidadeAtualId,
        criadoEm: novoDocumento.criadoEm,
      }, 201)
      return
    }

    const arquivarMatch = url.pathname.match(/^\/documentos\/([^/]+)\/arquivar$/)
    if (request.method() === 'PATCH' && arquivarMatch) {
      const documento = documentos.find((item) => item.documentoId === arquivarMatch[1])
      if (documento) {
        documento.status = 'ARQUIVADO'
      }

      await route.fulfill({ status: 204, body: '' })
      return
    }

    if (request.method() === 'POST' && url.pathname === '/tramitacoes') {
      const body = await request.postDataJSON() as {
        documentoId: string;
        unidadeOrigemId: string;
        unidadeDestinoId: string;
        despachante?: string;
        despacho?: string;
      }
      const documento = documentos.find((item) => item.documentoId === body.documentoId)

      if (!documento) {
        await criarRespostaJson(route, { detail: 'Documento não encontrado.' }, 404)
        return
      }

      contadorTramitacao += 1
      const tramitacao: TramitacaoState = {
        id: `tram-${contadorTramitacao}`,
        documentoId: body.documentoId,
        unidadeOrigemId: body.unidadeOrigemId,
        unidadeDestinoId: body.unidadeDestinoId,
        despachante: body.despachante?.trim() || null,
        despacho: body.despacho?.trim() || null,
        statusRecebimento: 'PENDENTE_RECEBIMENTO',
        tramitadoEm: '2026-03-13T13:00:00Z',
        recebidoEm: null,
        recusadoEm: null,
        justificativaRecusa: null,
      }

      documento.emTransitoPara = body.unidadeDestinoId
      tramitacoes.unshift(tramitacao)

      await criarRespostaJson(route, tramitacao, 201)
      return
    }

    const recebimentoMatch = url.pathname.match(/^\/tramitacoes\/([^/]+)\/recebimentos$/)
    if (request.method() === 'PATCH' && recebimentoMatch) {
      const tramitacao = tramitacoes.find((item) => item.id === recebimentoMatch[1])
      if (!tramitacao) {
        await criarRespostaJson(route, { detail: 'Tramitação não encontrada.' }, 404)
        return
      }

      const documento = documentos.find((item) => item.documentoId === tramitacao.documentoId)
      if (documento) {
        documento.unidadeAtualId = tramitacao.unidadeDestinoId
        documento.emTransitoPara = null
        documento.status = 'ATIVO'
      }

      tramitacao.statusRecebimento = 'RECEBIDA'
      tramitacao.recebidoEm = '2026-03-13T13:15:00Z'

      await criarRespostaJson(route, tramitacao)
      return
    }

    await criarRespostaJson(route, { detail: `Rota não mockada: ${url.pathname}` }, 500)
  })

  return {
    getLastCreatedDocumentId: () => ultimoDocumentoCriadoId,
  }
}
