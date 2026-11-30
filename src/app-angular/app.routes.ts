/* Liga os endereços públicos às telas Angular correspondentes. */
import type { Routes } from '@angular/router'
import { PaginaEntrarComponent } from './pages/publico/pagina-entrar.component'
import { PaginaFundacaoComponent } from './pages/publico/pagina-fundacao.component'
import { PaginaInicioClienteComponent } from './pages/cliente/pagina-inicio-cliente.component'
import { PaginaAgendarComponent } from './pages/cliente/pagina-agendar.component'
import { PaginaAgendamentosComponent } from './pages/cliente/pagina-agendamentos.component'
import { PaginaAnamneseComponent } from './pages/cliente/pagina-anamnese.component'
import { PaginaPerfilComponent } from './pages/cliente/pagina-perfil.component'
import { PaginaInicioPerfilComponent } from './pages/area/pagina-inicio-perfil.component'
import { PaginaClientesProfissionalComponent } from './pages/agenda/pagina-clientes-profissional.component'
import { PaginaAnamneseClienteComponent } from './pages/agenda/pagina-anamnese-cliente.component'
import { PaginaProcedimentosComponent } from './pages/gestao/pagina-procedimentos.component'
import { PaginaAgendamentosClinicaComponent } from './pages/gestao/pagina-agendamentos-clinica.component'
import { PaginaProfissionaisComponent } from './pages/gestao/pagina-profissionais.component'
import { PaginaAgendaComponent } from './pages/agenda/pagina-agenda.component'
import { protegerRota } from './guards/proteger-rota.guard'

export const rotas: Routes = [
  {
    path: '',
    component: PaginaFundacaoComponent,
  },
  {
    path: 'entrar',
    component: PaginaEntrarComponent,
  },
  {
    path: 'cliente',
    canActivate: [protegerRota],
    data: { perfisPermitidos: ['CLIENTE'] },
    children: [
      { path: '', component: PaginaInicioClienteComponent, pathMatch: 'full' },
      { path: 'agendar', component: PaginaAgendarComponent },
      { path: 'agendamentos', component: PaginaAgendamentosComponent },
      { path: 'anamnese', component: PaginaAnamneseComponent },
      { path: 'perfil', component: PaginaPerfilComponent },
    ],
  },
  {
    path: 'profissional',
    canActivate: [protegerRota],
    data: { perfisPermitidos: ['PROFISSIONAL'] },
    children: [
      { path: '', component: PaginaInicioPerfilComponent, pathMatch: 'full' },
      { path: 'agenda', component: PaginaAgendaComponent },
      { path: 'clientes', component: PaginaClientesProfissionalComponent },
      { path: 'clientes/:clienteId/anamnese', component: PaginaAnamneseClienteComponent },
      { path: 'procedimentos', component: PaginaProcedimentosComponent },
    ],
  },
  {
    path: 'administrador',
    canActivate: [protegerRota],
    data: { perfisPermitidos: ['ADMINISTRADOR'] },
    children: [
      { path: '', component: PaginaInicioPerfilComponent, pathMatch: 'full' },
      { path: 'agenda', component: PaginaAgendaComponent },
      { path: 'agendamentos', component: PaginaAgendamentosClinicaComponent },
      { path: 'procedimentos', component: PaginaProcedimentosComponent },
      { path: 'profissionais', component: PaginaProfissionaisComponent },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
]
