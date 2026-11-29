import { useContext } from 'react'
import { ContextoAutenticacao } from '../contexts/ContextoAutenticacao.ts'

export function useAutenticacao() {
  const contexto = useContext(ContextoAutenticacao)

  if (!contexto) {
    throw new Error('useAutenticacao precisa ser usado dentro de ProvedorAutenticacao.')
  }

  return contexto
}
