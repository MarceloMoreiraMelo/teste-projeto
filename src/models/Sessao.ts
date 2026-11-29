import type { Entidade } from './Entidade.ts'

export interface Sessao extends Entidade {
  usuarioId: string
}
