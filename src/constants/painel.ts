import type { DocumentoStatus } from '../types/models'

type StatusPainel = Exclude<DocumentoStatus, 'ENVIADO' | null>

export const mapaLabelStatusPainel: Record<StatusPainel, string> = {
  ATIVO: 'Ativo',
  ASSINADO: 'Assinado',
  ARQUIVADO: 'Arquivado',
  PENDENTE_RECEBIMENTO: 'Pendente de recebimento',
  RECEBIDA: 'Recebida',
  RECUSADA: 'Recusada',
}

export const mapaCorStatusPainel: Record<StatusPainel, string> = {
  ATIVO: '#2d6cdf',
  ASSINADO: '#1b998b',
  ARQUIVADO: '#6b7280',
  PENDENTE_RECEBIMENTO: '#f59e0b',
  RECEBIDA: '#16a34a',
  RECUSADA: '#dc2626',
}

export const ordemStatusPainel: StatusPainel[] = [
  'ATIVO',
  'ASSINADO',
  'PENDENTE_RECEBIMENTO',
  'RECEBIDA',
  'RECUSADA',
  'ARQUIVADO',
]
