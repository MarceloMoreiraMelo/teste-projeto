import { Navigate, Route, Routes } from 'react-router-dom'
import { RotaProtegida } from '../components/rotas/RotaProtegida.tsx'
import { PaginaInicioPerfil } from '../pages/area/PaginaInicioPerfil.tsx'
import { PaginaEntrar } from '../pages/publico/PaginaEntrar.tsx'
import { PaginaFundacao } from '../pages/publico/PaginaFundacao.tsx'
import { PaginaAgendar } from '../pages/cliente/PaginaAgendar.tsx'
import { PaginaAgendamentos } from '../pages/cliente/PaginaAgendamentos.tsx'
import { PaginaAnamnese } from '../pages/cliente/PaginaAnamnese.tsx'
import { PaginaPerfil } from '../pages/cliente/PaginaPerfil.tsx'
import { PaginaProcedimentos } from '../pages/gestao/PaginaProcedimentos.tsx'

/*
  As telas são ligadas aos endereços neste arquivo.
  As rotas dos perfis serão adicionadas junto com as telas de cada etapa.
*/

export function Rotas() {
  return (
    <Routes>
      <Route path="/" element={<PaginaFundacao />} />
      <Route path="/entrar" element={<PaginaEntrar />} />
      <Route element={<RotaProtegida />}>
        <Route path="/inicio" element={<PaginaInicioPerfil />} />
      </Route>
      <Route element={<RotaProtegida perfisPermitidos={['CLIENTE']} />}>
        <Route path="/cliente" element={<PaginaInicioPerfil />} />
        <Route path="/cliente/agendar" element={<PaginaAgendar />} />
        <Route path="/cliente/agendamentos" element={<PaginaAgendamentos />} />
        <Route path="/cliente/anamnese" element={<PaginaAnamnese />} />
        <Route path="/cliente/perfil" element={<PaginaPerfil />} />
      </Route>
      <Route element={<RotaProtegida perfisPermitidos={['PROFISSIONAL']} />}>
        <Route path="/profissional" element={<PaginaInicioPerfil />} />
        <Route path="/profissional/procedimentos" element={<PaginaProcedimentos />} />
      </Route>
      <Route element={<RotaProtegida perfisPermitidos={['ADMINISTRADOR']} />}>
        <Route path="/administrador" element={<PaginaInicioPerfil />} />
        <Route path="/administrador/procedimentos" element={<PaginaProcedimentos />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
