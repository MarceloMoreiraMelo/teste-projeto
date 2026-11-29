/*
  RepositorioProcedimento.ts
  Define como listar procedimentos ativos.
*/
import type { Procedimento } from '../../models/Procedimento.ts'
import type { Repositorio } from './Repositorio.ts'

export interface RepositorioProcedimento extends Repositorio<Procedimento> {
  listarAtivos(): Promise<Procedimento[]>
}
