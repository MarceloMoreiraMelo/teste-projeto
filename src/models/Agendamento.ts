/*
  Agendamento.ts
  Define os dados guardados para cada atendimento.
*/
import type { Entidade } from './Entidade.ts'
import type { StatusAgendamento } from '../types/StatusAgendamento.ts'

export interface Agendamento extends Entidade {
  clienteId: string
  profissionalId: string
  procedimentoId: string
  inicio: string
  fim: string
  status: StatusAgendamento
  precoCentavos?: number
  observacao?: string
}
