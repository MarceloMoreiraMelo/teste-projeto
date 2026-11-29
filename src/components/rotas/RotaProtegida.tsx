import { Navigate, Outlet } from 'react-router-dom'
import type { PerfilUsuario } from '../../types/PerfilUsuario.ts'
import { useAutenticacao } from '../../hooks/useAutenticacao.ts'
import { Aviso, Carregando } from '../common/index.ts'
import { rotaDoPerfil } from '../../utils/rotasPerfil.ts'

type PropriedadesRotaProtegida = {
  perfisPermitidos?: PerfilUsuario[]
}

export function RotaProtegida({ perfisPermitidos }: PropriedadesRotaProtegida) {
  const { usuario, carregando, erroInicializacao } = useAutenticacao()

  if (carregando) {
    return <Carregando texto="Preparando a demonstração..." />
  }

  if (erroInicializacao) {
    return <Aviso texto={erroInicializacao} tom="erro" />
  }

  if (!usuario) {
    return <Navigate to="/entrar" replace />
  }

  if (perfisPermitidos && !perfisPermitidos.includes(usuario.perfil)) {
    return <Navigate to={rotaDoPerfil(usuario.perfil)} replace />
  }

  return <Outlet />
}
