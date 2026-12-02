import type { DocumentoAreaTrabalhoLinha, DocumentoStatus } from '../types/models'
import type { TableColumn } from '../types/ui'

type TipoDocumentoAreaTrabalho = 'Ofício' | 'Memorando' | 'Processo' | 'Relatório'
type StatusAreaTrabalho = Exclude<DocumentoStatus, 'ENVIADO' | 'PENDENTE_RECEBIMENTO' | 'RECEBIDA' | 'RECUSADA' | null>

export const colunasAreaTrabalho: TableColumn<DocumentoAreaTrabalhoLinha>[] = [
  { name: 'protocolo', label: 'Protocolo', field: 'protocolo', align: 'left', sortable: true },
  { name: 'titulo', label: 'Título', field: 'titulo', align: 'left', sortable: true },
  { name: 'tipo', label: 'Tipo', field: 'tipo', align: 'left', sortable: true },
  { name: 'status', label: 'Status', field: 'status', align: 'left', sortable: true },
  { name: 'acoes', label: 'Ações', field: 'acoes', align: 'center', sortable: false },
]

export const opcoesTipo: Array<{ label: string; value: TipoDocumentoAreaTrabalho }> = [
  { label: 'Ofício', value: 'Ofício' },
  { label: 'Memorando', value: 'Memorando' },
  { label: 'Processo', value: 'Processo' },
  { label: 'Relatório', value: 'Relatório' },
]

export const opcoesTipoDocumento: Array<{ label: string; value: TipoDocumentoAreaTrabalho }> = [
  { label: 'Ofício', value: 'Ofício' },
  { label: 'Memorando', value: 'Memorando' },
  { label: 'Processo administrativo', value: 'Processo' },
  { label: 'Relatório', value: 'Relatório' },
]

export const opcoesStatus: Array<{ label: string; value: StatusAreaTrabalho }> = [
  { label: 'Ativo', value: 'ATIVO' },
  { label: 'Assinado', value: 'ASSINADO' },
  { label: 'Arquivado', value: 'ARQUIVADO' },
]

export const mapaIconeTipo: Record<TipoDocumentoAreaTrabalho, string> = {
  Ofício: 'mail',
  Memorando: 'note',
  Processo: 'account_tree',
  Relatório: 'summarize',
}

export const mapaCorTipo: Record<TipoDocumentoAreaTrabalho, string> = {
  Ofício: 'info',
  Memorando: 'deep-purple-4',
  Processo: 'amber-8',
  Relatório: 'teal-6',
}

export const mapaCorStatus: Record<StatusAreaTrabalho, string> = {
  ATIVO: 'info',
  ASSINADO: 'secondary',
  ARQUIVADO: 'grey-7',
}

export const mapaLabelStatus: Record<StatusAreaTrabalho, string> = {
  ATIVO: 'Ativo',
  ASSINADO: 'Assinado',
  ARQUIVADO: 'Arquivado',
}
