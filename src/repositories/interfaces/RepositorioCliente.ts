/*
  RepositorioCliente.ts
  Define consultas específicas para clientes.
*/
import type { Cliente } from '../../models/Usuario.ts'
import type { Repositorio } from './Repositorio.ts'

export interface RepositorioCliente extends Repositorio<Cliente> {
  buscarPorEmail(email: string): Promise<Cliente | null>
}
