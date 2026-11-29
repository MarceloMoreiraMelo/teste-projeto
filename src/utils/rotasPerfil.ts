/*
  rotasPerfil.ts
  Escolhe a página inicial adequada a cada perfil.
*/
import type { PerfilUsuario } from '../types/PerfilUsuario.ts'

// Retorna a página inicial correspondente ao perfil.
export function rotaDoPerfil(perfil: PerfilUsuario): string {
  switch (perfil) {
    case 'CLIENTE':
      return '/cliente'
    case 'PROFISSIONAL':
      return '/profissional'
    case 'ADMINISTRADOR':
      return '/administrador'
  }
}
