/*
  Usuario.ts
  Define os dados comuns e específicos dos perfis.
*/
import type { PerfilUsuario } from '../types/PerfilUsuario.ts'
import type { Entidade } from './Entidade.ts'

export interface Usuario extends Entidade {
  nome: string
  email: string
  perfil: PerfilUsuario
  ativo: boolean
  telefone?: string
  especialidade?: string
}

export interface Cliente extends Usuario {
  perfil: 'CLIENTE'
  telefone?: string
}

export interface Profissional extends Usuario {
  perfil: 'PROFISSIONAL'
  especialidade: string
}

export interface Administrador extends Usuario {
  perfil: 'ADMINISTRADOR'
}
