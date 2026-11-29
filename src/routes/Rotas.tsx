/*
  Rotas.tsx
  Liga endereços do navegador às telas e limita o acesso por perfil.
*/
import { Navigate, Route, Routes } from 'react-router-dom'
import { RotaProtegida } from '../components/rotas/RotaProtegida.tsx'
import { PaginaInicioPerfil } from '../pages/area/PaginaInicioPerfil.tsx'
import { PaginaEntrar } from '../pages/publico/PaginaEntrar.tsx'
import { PaginaFundacao } from '../pages/publico/PaginaFundacao.tsx'
import { PaginaAgendar } from '../pages/cliente/PaginaAgendar.tsx'
import { PaginaInicioCliente } from '../pages/cliente/PaginaInicioCliente.tsx'
import { PaginaAgendamentos } from '../pages/cliente/PaginaAgendamentos.tsx'
import { PaginaAnamnese } from '../pages/cliente/PaginaAnamnese.tsx'
import { PaginaPerfil } from '../pages/cliente/PaginaPerfil.tsx'
import { PaginaProcedimentos } from '../pages/gestao/PaginaProcedimentos.tsx'
import { PaginaProfissionais } from '../pages/gestao/PaginaProfissionais.tsx'
import { PaginaAgendamentosClinica } from '../pages/gestao/PaginaAgendamentosClinica.tsx'
import { PaginaAgenda } from '../pages/agenda/PaginaAgenda.tsx'
import { PaginaClientesProfissional } from '../pages/agenda/PaginaClientesProfissional.tsx'
import { PaginaAnamneseCliente } from '../pages/agenda/PaginaAnamneseCliente.tsx'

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
        <Route path="/cliente" element={<PaginaInicioCliente />} />
        <Route path="/cliente/agendar" element={<PaginaAgendar />} />
        <Route path="/cliente/agendamentos" element={<PaginaAgendamentos />} />
        <Route path="/cliente/anamnese" element={<PaginaAnamnese />} />
        <Route path="/cliente/perfil" element={<PaginaPerfil />} />
      </Route>
      <Route element={<RotaProtegida perfisPermitidos={['PROFISSIONAL']} />}>
        <Route path="/profissional" element={<PaginaInicioPerfil />} />
        <Route path="/profissional/agenda" element={<PaginaAgenda />} />
        <Route path="/profissional/clientes" element={<PaginaClientesProfissional />} />
        <Route path="/profissional/clientes/:clienteId/anamnese" element={<PaginaAnamneseCliente />} />
        <Route path="/profissional/procedimentos" element={<PaginaProcedimentos />} />
      </Route>
      <Route element={<RotaProtegida perfisPermitidos={['ADMINISTRADOR']} />}>
        <Route path="/administrador" element={<PaginaInicioPerfil />} />
        <Route path="/administrador/agenda" element={<PaginaAgenda />} />
        <Route path="/administrador/agendamentos" element={<PaginaAgendamentosClinica />} />
        <Route path="/administrador/procedimentos" element={<PaginaProcedimentos />} />
        <Route path="/administrador/profissionais" element={<PaginaProfissionais />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
