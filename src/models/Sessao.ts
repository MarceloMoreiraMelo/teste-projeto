/*
  Sessao.ts
  Define qual usuário está conectado na demonstra??o.
*/
import type { Entidade } from './Entidade.ts'

export interface Sessao extends Entidade {
  usuarioId: string
}
