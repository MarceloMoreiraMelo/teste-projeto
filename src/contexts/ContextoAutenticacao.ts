/*
  ContextoAutenticacao.ts
  Define os dados e as ações compartilhados pela sessão.
*/
import { createContext } from 'react'
import type { Usuario } from '../models/Usuario.ts'

export type EstadoAutenticacao = {
  usuario: Usuario | null
  carregando: boolean
  erroInicializacao: string | null
  entrar: (email: string, senha: string) => Promise<Usuario>
  registrarCliente: (dados: { nome: string; email: string; telefone: string }) => Promise<Usuario>
  atualizarPerfil: (dados: { nome: string; telefone: string }) => Promise<Usuario>
  sair: () => Promise<void>
  restaurarDemo: () => Promise<void>
}

export const ContextoAutenticacao = createContext<EstadoAutenticacao | null>(null)
