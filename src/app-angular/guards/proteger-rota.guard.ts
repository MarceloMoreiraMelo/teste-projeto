/*
  Confere a sessão e o perfil antes de abrir uma área do sistema.
*/
import { inject } from '@angular/core'
import { Router, type CanActivateFn } from '@angular/router'
import { EstadoAutenticacaoService } from '../servicos/estado-autenticacao.service'
import { rotaDoPerfil } from '../../utils/rotasPerfil.ts'

export const protegerRota: CanActivateFn = (rota) => {
  const autenticacao = inject(EstadoAutenticacaoService)
  const router = inject(Router)
  const usuario = autenticacao.usuario()

  if (!usuario) {
    return router.parseUrl('/entrar')
  }

  const perfisPermitidos = rota.data['perfisPermitidos']
  if (
    Array.isArray(perfisPermitidos) &&
    !perfisPermitidos.includes(usuario.perfil)
  ) {
    return router.parseUrl(rotaDoPerfil(usuario.perfil))
  }

  return true
}
