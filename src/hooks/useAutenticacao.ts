/*
  useAutenticacao.ts
  Oferece às telas acesso simples ? sessão atual.
*/
import { useContext } from 'react'
import { ContextoAutenticacao } from '../contexts/ContextoAutenticacao.ts'

// Retorna os dados e ações de autenticação compartilhados.
export function useAutenticacao() {
  const contexto = useContext(ContextoAutenticacao)

  if (!contexto) {
    throw new Error('useAutenticacao precisa ser usado dentro de ProvedorAutenticacao.')
  }

  return contexto
}
