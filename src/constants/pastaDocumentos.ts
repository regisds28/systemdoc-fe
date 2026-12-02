import type { DocumentoStatus, DocumentoPastaLinha } from '../types/models'
import type { PastaTipo } from '../types/navigation'
import type { TableColumn } from '../types/ui'

type StatusPastaDocumento = Exclude<DocumentoStatus, null>

export const mapaCorStatusPasta: Record<StatusPastaDocumento, string> = {
  ATIVO: 'info',
  ASSINADO: 'secondary',
  ARQUIVADO: 'grey-7',
  ENVIADO: 'primary',
  PENDENTE_RECEBIMENTO: 'warning',
  RECEBIDA: 'positive',
  RECUSADA: 'negative',
}

export const mapaLabelStatusPasta: Record<StatusPastaDocumento, string> = {
  ATIVO: 'Ativo',
  ASSINADO: 'Assinado',
  ARQUIVADO: 'Arquivado',
  ENVIADO: 'Enviado',
  PENDENTE_RECEBIMENTO: 'Pendente de recebimento',
  RECEBIDA: 'Recebida',
  RECUSADA: 'Recusada',
}

export function criarColunasPastaDocumentos(
  tipoPasta: PastaTipo,
  recebido?: boolean,
): TableColumn<DocumentoPastaLinha>[] {
  const exibeAcoesRecebimento = tipoPasta === 'documentos' && recebido === false
  const colunasDestino: TableColumn<DocumentoPastaLinha>[] = tipoPasta === 'enviados'
    ? [
      { name: 'unidadeTramitadora', label: 'Destino', field: 'unidadeTramitadora', align: 'left', sortable: false },
      { name: 'tramitadoEm', label: 'Enviado em', field: 'tramitadoEm', align: 'left', sortable: false },
    ]
    : []
  const colunasAcoes: TableColumn<DocumentoPastaLinha>[] = exibeAcoesRecebimento
    ? [{ name: 'acoes', label: 'Ações', field: 'acoes', align: 'center', sortable: false }]
    : []

  return [
    { name: 'protocolo', label: 'Protocolo', field: 'protocolo', align: 'left', sortable: true },
    { name: 'titulo', label: 'Título', field: 'titulo', align: 'left', sortable: true },
    { name: 'tipo', label: 'Tipo', field: 'tipo', align: 'left', sortable: true },
    ...colunasDestino,
    { name: 'status', label: 'Status', field: 'status', align: 'left', sortable: true },
    ...colunasAcoes,
  ]
}
