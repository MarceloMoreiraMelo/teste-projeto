import type { PerfilUsuario } from '../types/PerfilUsuario.ts'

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
