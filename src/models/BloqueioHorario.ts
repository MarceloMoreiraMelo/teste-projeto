import type { Entidade } from './Entidade.ts'

export interface BloqueioHorario extends Entidade {
  profissionalId: string
  inicio: string
  fim: string
  motivo?: string
}
