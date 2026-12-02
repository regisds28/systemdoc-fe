import type { QNotifyCreateOptions } from 'quasar'

type TipoNotificacao = NonNullable<QNotifyCreateOptions['type']>

export const mensagensErro = {
  carregarDocumentos: 'Não foi possível carregar os documentos.',
  carregarDetalhesDocumento: 'Não foi possível carregar os detalhes do documento.',
  carregarDadosOperacionais: 'Não foi possível carregar os dados operacionais da unidade.',
  carregarUnidades: 'Não foi possível carregar as unidades.',
  criarDocumento: 'Não foi possível criar o documento.',
  atualizarDocumento: 'Não foi possível atualizar o documento.',
  assinarDocumento: 'Não foi possível assinar o documento.',
  cancelarAssinaturaDocumento: 'Não foi possível cancelar a assinatura do documento.',
  arquivarDocumento: 'Não foi possível arquivar o documento.',
  tramitarDocumento: 'Não foi possível tramitar o documento.',
  receberDocumento: 'Não foi possível receber o documento.',
  recusarDocumento: 'Não foi possível recusar o documento.',
  cadastrarUnidade: 'Não foi possível cadastrar a unidade.',
} as const

export const mensagensSucesso = {
  documentoCriado: 'Documento criado com sucesso.',
  documentoAtualizado: 'Documento atualizado com sucesso.',
  documentoTramitado: 'Documento tramitado com sucesso.',
  unidadeCadastrada: 'Unidade cadastrada com sucesso.',
} as const

export function criarNotificacao(
  type: TipoNotificacao,
  message: string,
): QNotifyCreateOptions {
  return {
    type,
    message,
    position: 'top-right',
  }
}

export function mensagemDocumentoConcluido(
  acao: 'recebido' | 'recusado' | 'assinado' | 'arquivado',
  titulo?: string | null,
): string {
  return titulo
    ? `Documento "${titulo}" ${acao} com sucesso.`
    : `Documento ${acao} com sucesso.`
}

export function mensagemDocumentosConcluidos(
  quantidade: number,
  acao: 'assinados' | 'arquivados',
): string {
  return `${quantidade} documento(s) ${acao} com sucesso.`
}

export function mensagemItensIgnorados(
  quantidade: number,
  motivo: string,
): string {
  return `${quantidade} item(ns) foram ignorados porque ${motivo}.`
}

export function mensagemAssinaturaCancelada(titulo?: string | null): string {
  return titulo
    ? `Assinatura do documento "${titulo}" cancelada com sucesso.`
    : 'Assinatura cancelada com sucesso.'
}

export function mensagemAssinaturasCanceladas(quantidade: number): string {
  return `Assinatura de ${quantidade} documento(s) cancelada(s) com sucesso.`
}
