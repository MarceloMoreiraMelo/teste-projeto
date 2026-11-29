/*
  RepositorioProfissional.ts
  Define como localizar profissionais por e-mail.
*/
import type { Profissional } from '../../models/Usuario.ts'
import type { Repositorio } from './Repositorio.ts'

export interface RepositorioProfissional extends Repositorio<Profissional> {
  buscarPorEmail(email: string): Promise<Profissional | null>
}
