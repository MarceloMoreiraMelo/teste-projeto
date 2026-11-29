import type { Anamnese } from '../../models/Anamnese.ts'
import type { Repositorio } from './Repositorio.ts'

export interface RepositorioAnamnese extends Repositorio<Anamnese> {
  buscarPorCliente(clienteId: string): Promise<Anamnese | null>
}
