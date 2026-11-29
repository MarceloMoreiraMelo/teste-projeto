import type { Agendamento } from '../../models/Agendamento.ts'
import type { Repositorio } from './Repositorio.ts'

export interface RepositorioAgendamento extends Repositorio<Agendamento> {
  listarPorCliente(clienteId: string): Promise<Agendamento[]>
  listarPorProfissional(profissionalId: string): Promise<Agendamento[]>
}
