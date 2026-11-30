/*
  Página inicial das áreas profissional e administrativa.
*/
import { Component, inject } from '@angular/core'
import { Router } from '@angular/router'
import { REGRAS_NEGOCIO } from '../../../config/regrasNegocio.ts'
import { EstadoAutenticacaoService } from '../../servicos/estado-autenticacao.service'
import { BotaoComponent } from '../../componentes/botao.component'
import { CartaoComponent } from '../../componentes/cartao.component'
import { TituloSecaoComponent } from '../../componentes/titulo-secao.component'

@Component({
  selector: 'ce-pagina-inicio-perfil',
  imports: [BotaoComponent, CartaoComponent, TituloSecaoComponent],
  template: `
    @if (auth.usuario(); as usuario) {
      <main class="pagina">
        <header class="cabecalho">
          <ce-titulo-secao
            [titulo]="'Olá, ' + usuario.nome"
            [descricao]="descricaoPerfil(usuario.perfil) + ' · ' + usuario.email"
            nivel="pagina"
          />
          <div class="acoes">
            <ce-botao variante="secundario" (click)="navegarPara('/')">Início</ce-botao>
            <ce-botao (click)="encerrarSessao()">Sair</ce-botao>
          </div>
        </header>

        <ce-cartao [titulo]="tituloPerfil(usuario.perfil)">
          <p>{{ textoPerfil(usuario.perfil) }}</p>
          <ul class="lista">
            @for (item of itens(usuario.perfil); track item) {
              <li>{{ item }}</li>
            }
          </ul>
          <nav class="atalhos" aria-label="Atalhos da área">
            @for (atalho of atalhos(usuario.perfil); track atalho.destino) {
              <ce-botao (click)="navegarPara(atalho.destino)">{{ atalho.texto }}</ce-botao>
            }
          </nav>
          <p class="aviso">
            Cancelamentos devem ser solicitados com pelo menos
            {{ horasCancelamento }} horas de antecedência.
          </p>
        </ce-cartao>
      </main>
    }
  `,
  styleUrl: '../../../pages/area/PaginaInicioPerfil.css',
})
export class PaginaInicioPerfilComponent {
  readonly auth = inject(EstadoAutenticacaoService)
  readonly horasCancelamento = REGRAS_NEGOCIO.antecedenciaCancelamentoHoras
  private readonly router = inject(Router)

  tituloPerfil(perfil: string): string {
    return perfil === 'ADMINISTRADOR' ? 'Área administrativa' : 'Área do profissional'
  }

  descricaoPerfil(perfil: string): string {
    return perfil === 'ADMINISTRADOR'
      ? 'Gestão dos principais cadastros da clínica'
      : 'Agenda de atendimentos e acompanhamento de clientes'
  }

  textoPerfil(perfil: string): string {
    return perfil === 'ADMINISTRADOR'
      ? 'Gerencie os principais cadastros e atendimentos da clínica.'
      : 'Consulte a agenda e acompanhe os horários de atendimento.'
  }

  itens(perfil: string): string[] {
    return perfil === 'ADMINISTRADOR'
      ? ['Agendamentos', 'Procedimentos', 'Profissionais']
      : ['Agenda diária e semanal', 'Atendimentos e clientes vinculados', 'Bloqueio e liberação de horários']
  }

  atalhos(perfil: string): { texto: string; destino: string }[] {
    return perfil === 'ADMINISTRADOR'
      ? [
          { texto: 'Agenda da clínica', destino: '/administrador/agenda' },
          { texto: 'Agendamentos', destino: '/administrador/agendamentos' },
          { texto: 'Gerenciar procedimentos', destino: '/administrador/procedimentos' },
          { texto: 'Gerenciar profissionais', destino: '/administrador/profissionais' },
        ]
      : [
          { texto: 'Minha agenda', destino: '/profissional/agenda' },
          { texto: 'Clientes vinculados', destino: '/profissional/clientes' },
          { texto: 'Gerenciar procedimentos', destino: '/profissional/procedimentos' },
        ]
  }

  navegarPara(destino: string): void {
    void this.router.navigateByUrl(destino)
  }

  async encerrarSessao(): Promise<void> {
    await this.auth.sair()
    await this.router.navigateByUrl('/entrar')
  }
}
