/*
  RepositorioBloqueioHorario.ts
  Define como listar os bloqueios de um profissional.
*/
import type { BloqueioHorario } from '../../models/BloqueioHorario.ts'
import type { Repositorio } from './Repositorio.ts'

export interface RepositorioBloqueioHorario extends Repositorio<BloqueioHorario> {
  listarPorProfissional(profissionalId: string): Promise<BloqueioHorario[]>
}
