/*
  Página inicial pública da Clínica Elegance.
  Apresenta as áreas do sistema e permite abrir o acesso demonstrativo.
*/
import { Component, inject } from '@angular/core'
import { Router } from '@angular/router'
import { BotaoComponent } from '../../componentes/botao.component'
import { CartaoComponent } from '../../componentes/cartao.component'
import { TituloSecaoComponent } from '../../componentes/titulo-secao.component'

@Component({
  selector: 'ce-pagina-fundacao',
  imports: [BotaoComponent, CartaoComponent, TituloSecaoComponent],
  template: `
    <main class="pagina">
      <header class="cabecalho">
        <div class="marca">
          <span class="simbolo" aria-hidden="true">E</span>
          Clínica Elegance
        </div>
        <ce-titulo-secao
          titulo="Cuidado, organização e confiança"
          descricao="Conheça o sistema demonstrativo de gestão da clínica."
          nivel="pagina"
        />
        <ce-botao (click)="acessarDemonstracao()">Acessar demonstração</ce-botao>
      </header>

      <section class="grade" aria-label="Áreas disponíveis do sistema">
        @for (area of areas; track area.titulo) {
          <ce-cartao [titulo]="area.titulo">
            <p class="textoCartao">{{ area.descricao }}</p>
          </ce-cartao>
        }
      </section>

      <p class="rodape">Ambiente demonstrativo · Nenhum dado real é utilizado.</p>
    </main>
  `,
  styleUrl: '../../../pages/publico/PaginaFundacao.css',
})
export class PaginaFundacaoComponent {
  private readonly router = inject(Router)

  readonly areas = [
    {
      titulo: 'Área do cliente',
      descricao: 'Acesso a cadastro, agendamentos, histórico e anamnese.',
    },
    {
      titulo: 'Área profissional',
      descricao: 'Agenda de atendimentos, clientes autorizados e horários.',
    },
    {
      titulo: 'Área administrativa',
      descricao: 'Gestão de agendamentos, procedimentos e profissionais.',
    },
  ]

  // Abre a tela de login simulada.
  acessarDemonstracao(): void {
    void this.router.navigateByUrl('/entrar')
  }
}
