/*
  Vitrine de serviços para clientes.
  As informações continuam vindo do serviço de procedimentos.
*/
import {
  ChangeDetectorRef,
  Component,
  inject,
  type OnInit,
} from '@angular/core'
import { Router } from '@angular/router'
import type { Procedimento } from '../../../models/Procedimento.ts'
import { listarProcedimentos } from '../../../services/servicoProcedimentos.ts'
import { formatarPreco } from '../../../utils/moeda.ts'
import { EstadoAutenticacaoService } from '../../servicos/estado-autenticacao.service'
import { AvisoComponent } from '../../componentes/aviso.component'
import { BotaoComponent } from '../../componentes/botao.component'

@Component({
  selector: 'ce-pagina-inicio-cliente',
  imports: [AvisoComponent, BotaoComponent],
  template: `
    <main class="pagina">
      <header class="cabecalho">
        <div>
          <p class="sobretitulo">Clínica Elegance · Área do cliente</p>
          <h1>Olá, {{ auth.usuario()?.nome }}</h1>
          <p class="email">{{ auth.usuario()?.email }}</p>
        </div>
        <nav class="acoesCabecalho" aria-label="Ações da conta">
          <ce-botao variante="secundario" (click)="navegarPara('/cliente/agendamentos')">
            Meus agendamentos
          </ce-botao>
          <ce-botao variante="secundario" (click)="navegarPara('/cliente/anamnese')">
            Anamnese
          </ce-botao>
          <ce-botao variante="secundario" (click)="navegarPara('/cliente/perfil')">
            Meu perfil
          </ce-botao>
          <ce-botao variante="secundario" (click)="encerrarSessao()">Sair</ce-botao>
        </nav>
      </header>

      <section id="servicos" class="secaoServicos" aria-labelledby="titulo-servicos">
        <div class="cabecalhoSecao">
          <div>
            <p class="sobretitulo">Escolha seu cuidado</p>
            <h2 id="titulo-servicos">Serviços disponíveis</h2>
          </div>
          <p>Confira imagens, descrições e preços. Escolha um serviço para ver os horários disponíveis.</p>
        </div>

        @if (erro) {
          <ce-aviso [texto]="erro" tom="erro" />
        }
        @if (carregando) {
          <p role="status">Carregando serviços...</p>
        }
        @if (!carregando && procedimentos.length === 0) {
          <section class="estadoVazio">
            <h3>Nenhum serviço disponível no momento</h3>
            <p>A equipe da clínica ainda não cadastrou serviços ativos para agendamento.</p>
          </section>
        }
        @if (!carregando && procedimentos.length > 0) {
          <div class="gradeServicos">
            @for (procedimento of procedimentos; track procedimento.id) {
              <article class="cartaoServico">
                @if (procedimento.imagem) {
                  <img class="imagemServico" [src]="procedimento.imagem" alt="" />
                } @else {
                  <div class="imagemAusente" aria-hidden="true">Clínica Elegance</div>
                }
                <div class="conteudoServico">
                  <div class="tituloServico">
                    <h3>{{ procedimento.nome }}</h3>
                    <span>{{ procedimento.duracaoMinutos }} min</span>
                  </div>
                  <p class="descricaoServico">{{ procedimento.descricao }}</p>
                  <div class="rodapeServico">
                    <strong>{{ preco(procedimento.precoCentavos) }}</strong>
                    <ce-botao (click)="agendar(procedimento.id)">Escolher serviço</ce-botao>
                  </div>
                </div>
              </article>
            }
          </div>
        }
      </section>
    </main>
  `,
  styleUrl: '../../../pages/cliente/PaginaInicioCliente.css',
})
export class PaginaInicioClienteComponent implements OnInit {
  readonly auth = inject(EstadoAutenticacaoService)
  procedimentos: Procedimento[] = []
  carregando = true
  erro: string | null = null

  private readonly router = inject(Router)
  private readonly detectarMudancas = inject(ChangeDetectorRef)

  ngOnInit(): void {
    void this.carregarProcedimentos()
  }

  // Busca somente serviços ativos para novos agendamentos.
  async carregarProcedimentos(): Promise<void> {
    try {
      const lista = await listarProcedimentos()
      this.procedimentos = lista.filter((item) => item.ativo)
    } catch (falha: unknown) {
      this.erro = falha instanceof Error
        ? falha.message
        : 'Não foi possível carregar os serviços.'
    } finally {
      this.carregando = false
      this.detectarMudancas.markForCheck()
    }
  }

  // Abre o formulário já com o serviço que a pessoa escolheu.
  agendar(procedimentoId: string): void {
    void this.router.navigate(['/cliente/agendar'], {
      queryParams: { procedimentoId },
    })
  }

  navegarPara(destino: string): void {
    void this.router.navigateByUrl(destino)
  }

  async encerrarSessao(): Promise<void> {
    try {
      await this.auth.sair()
      await this.router.navigateByUrl('/entrar')
    } catch (falha: unknown) {
      this.erro = falha instanceof Error
        ? falha.message
        : 'Não foi possível encerrar a sessão.'
    }
  }

  preco(valor: number): string {
    return formatarPreco(valor)
  }
}
