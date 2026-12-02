import { expect, test, type Page } from '@playwright/test'

import { installApiMock } from './helpers/mockApi'

async function selecionarOpcaoPorTestId(page: Page, testId: string, optionLabel: string) {
  await page.getByTestId(testId).click()
  await page.getByText(optionLabel, { exact: true }).click()
}

test('jornada feliz: selecionar unidade, criar, tramitar, receber e arquivar documento', async ({ page }) => {
  const api = await installApiMock(page)

  await page.goto('/painel')

  await expect(page).toHaveURL(/\/painel$/)

  await page.getByTestId('sidebar-node-unidade-1').click()
  await page.getByTestId('sidebar-node-unidade-1-area-trabalho').click()

  await expect(page).toHaveURL(/\/unidades\/1\/area-trabalho$/)

  await page.getByTestId('area-trabalho-novo-documento').click()
  await page.getByTestId('novo-documento-protocolo').fill('PROTO-E2E')
  await selecionarOpcaoPorTestId(page, 'novo-documento-tipo', 'Ofício')
  await page.getByTestId('novo-documento-titulo').fill('Documento E2E')
  await page.getByTestId('novo-documento-conteudo').fill('Conteúdo E2E')
  await page.getByTestId('novo-documento-salvar').click()

  await expect(page.getByText('Documento criado com sucesso.')).toBeVisible()
  await expect(page.getByText('Documento E2E')).toBeVisible()

  const documentoId = api.getLastCreatedDocumentId()
  expect(documentoId).toBeTruthy()

  await page.getByTestId(`area-trabalho-tramitar-${documentoId}`).click()
  await selecionarOpcaoPorTestId(page, 'tramitar-destino', 'DGS — Diretoria de Gestão')
  await page.getByTestId('tramitar-despacho').fill('Enviar para análise')
  await page.getByTestId('tramitar-confirmar').click()

  await expect(page.getByText('Documento tramitado com sucesso.')).toBeVisible()

  await page.getByTestId('sidebar-node-unidade-2').click()
  await page.getByTestId('sidebar-node-unidade-2-a-receber').click()

  await expect(page).toHaveURL(/\/unidades\/2\/a-receber$/)
  await expect(page.getByText('Documento E2E')).toBeVisible()

  await page.getByTestId(`pasta-receber-${documentoId}`).click()

  await expect(page.getByText('Documento "Documento E2E" recebido com sucesso.')).toBeVisible()
  await expect(page).toHaveURL(/\/unidades\/2\/area-trabalho$/)

  await page.getByTestId(`area-trabalho-arquivar-${documentoId}`).click()
  await page.getByTestId('arquivamento-confirmar').click()

  await expect(page.getByText('Documento "Documento E2E" arquivado com sucesso.')).toBeVisible()
  await expect(page.getByTestId(`area-trabalho-arquivar-${documentoId}`)).not.toBeVisible()
})

test('mostra mensagem de erro do backend ao cadastrar unidade', async ({ page }) => {
  await installApiMock(page, { failCreateUnit: true })

  await page.goto('/unidades')

  await expect(page).toHaveURL(/\/unidades$/)

  await page.getByTestId('unidades-cadastrar').click()
  await page.getByTestId('cadastro-unidade-sigla').fill('DCO')
  await page.getByTestId('cadastro-unidade-nome').fill('Duplicada')
  await page.getByTestId('cadastro-unidade-salvar').click()

  await expect(page.getByText('Sigla já cadastrada.')).toBeVisible()
  await expect(page.getByText('Cadastrar unidade tramitadora')).toBeVisible()
})
