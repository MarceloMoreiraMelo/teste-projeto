/*
  Próximos atendimentos e histórico da conta cliente.
*/
import {
  ChangeDetectorRef,
  Component,
  inject,
  type OnInit,
} from '@angular/core'
import { NgTemplateOutlet } from '@angular/common'
import { Router } from '@angular/router'
import { REGRAS_NEGOCIO } from '../../../config/regrasNegocio.ts'
import { formatarPreco } from '../../../utils/moeda.ts'
import {
  cancelarAgendamento,
  listarAgendamentosComDetalhes,
  type AgendamentoComDetalhes,
} from '../../../services/servicoAgendamentos.ts'
import { EstadoAutenticacaoService } from '../../servicos/estado-autenticacao.service'
import { AvisoComponent } from '../../componentes/aviso.component'
import { BotaoComponent } from '../../componentes/botao.component'
import { CartaoComponent } from '../../componentes/cartao.component'
import { TituloSecaoComponent } from '../../componentes/titulo-secao.component'

@Component({
  selector: 'ce-pagina-agendamentos',
  imports: [
    NgTemplateOutlet,
    AvisoComponent,
    BotaoComponent,
    CartaoComponent,
    TituloSecaoComponent,
  ],
  template: `
    <main class="pagina">
      <header class="cabecalho">
        <ce-titulo-secao
          titulo="Meus agendamentos"
          descricao="Acompanhe próximos atendimentos e consulte o histórico."
          nivel="pagina"
        />
        <div>
          <ce-botao variante="secundario" (click)="navegarPara('/cliente')">Voltar</ce-botao>
          <ce-botao (click)="navegarPara('/cliente/agendar')">Agendar procedimento</ce-botao>
        </div>
      </header>

      @if (erro) {
        <ce-aviso [texto]="erro" tom="erro" />
      }
      @if (mensagem) {
        <ce-aviso [texto]="mensagem" tom="sucesso" />
      }
      @if (carregando) {
        <p role="status">Consultando seus agendamentos...</p>
      }

      @if (!carregando) {
        <div class="lista">
          <section aria-label="Próximos atendimentos">
            <h2>Próximos</h2>
            @if (proximos.length > 0) {
              <div class="lista">
                @for (agendamento of proximos; track agendamento.id) {
                  <ng-container
                    *ngTemplateOutlet="cartao; context: { $implicit: agendamento }"
                  />
                }
              </div>
            } @else {
              <ce-cartao titulo="Nenhum atendimento futuro">
                <p>Quando você agendar um procedimento, ele aparecerá aqui.</p>
                <ce-botao (click)="navegarPara('/cliente/agendar')">Encontrar horário</ce-botao>
              </ce-cartao>
            }
          </section>

          <section aria-label="Histórico de atendimentos">
            <h2>Histórico</h2>
            @if (historico.length > 0) {
              <div class="lista">
                @for (agendamento of historico; track agendamento.id) {
                  <ng-container
                    *ngTemplateOutlet="cartao; context: { $implicit: agendamento }"
                  />
                }
              </div>
            } @else {
              <ce-cartao titulo="Histórico vazio">
                <p>Atendimentos anteriores e cancelados aparecerão aqui.</p>
              </ce-cartao>
            }
          </section>
        </div>
      }

      <ng-template #cartao let-agendamento>
        <ce-cartao>
          <h3>{{ agendamento.procedimentoNome }}</h3>
          <div class="detalhes">
            <p>{{ dataEHora(agendamento.inicio) }}</p>
            <p>Profissional: {{ agendamento.profissionalNome }}</p>
            @if (agendamento.precoCentavos !== undefined) {
              <p>Valor no agendamento: {{ preco(agendamento.precoCentavos) }}</p>
            }
            <p>Status: {{ statusLegivel(agendamento.status) }}</p>
          </div>
          @if (podeCancelar(agendamento)) {
            <div class="acoes">
              <ce-botao
                variante="secundario"
                [disabled]="cancelando === agendamento.id"
                (click)="cancelar(agendamento.id)"
              >
                {{ cancelando === agendamento.id ? 'Cancelando...' : 'Cancelar agendamento' }}
              </ce-botao>
            </div>
          } @else if (statusAtivo(agendamento.status)) {
            <p>
              O cancelamento exige antecedência mínima de
              {{ horasCancelamento }} horas.
            </p>
          }
        </ce-cartao>
      </ng-template>
    </main>
  `,
  styleUrl: '../../../pages/cliente/PaginaAgendamentos.css',
})
export class PaginaAgendamentosComponent implements OnInit {
  readonly horasCancelamento = REGRAS_NEGOCIO.antecedenciaCancelamentoHoras
  agendamentos: AgendamentoComDetalhes[] = []
  carregando = true
  erro: string | null = null
  mensagem: string | null = null
  cancelando: string | null = null
  private readonly auth = inject(EstadoAutenticacaoService)
  private readonly router = inject(Router)
  private readonly detectarMudancas = inject(ChangeDetectorRef)
  private readonly agora = Date.now()

  get proximos(): AgendamentoComDetalhes[] {
    return this.agendamentos.filter(
      (item) =>
        item.status !== 'CANCELADO' &&
        item.status !== 'CONCLUIDO' &&
        Date.parse(item.inicio) >= this.agora,
    )
  }

  get historico(): AgendamentoComDetalhes[] {
    return this.agendamentos.filter((item) => !this.proximos.includes(item))
  }

  ngOnInit(): void {
    void this.carregar()
  }

  // Atualiza a lista usando o identificador da sessão.
  async carregar(): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario) return

    this.erro = null
    try {
      this.agendamentos = await listarAgendamentosComDetalhes(usuario.id)
    } catch (falha: unknown) {
      this.erro = falha instanceof Error
        ? falha.message
        : 'Não foi possível consultar os agendamentos.'
    } finally {
      this.carregando = false
      this.detectarMudancas.markForCheck()
    }
  }

  // Confirma com a pessoa antes de cancelar o atendimento.
  async cancelar(id: string): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario || !globalThis.confirm('Deseja cancelar este agendamento?')) return

    this.cancelando = id
    this.erro = null
    this.mensagem = null
    try {
      await cancelarAgendamento(usuario.id, id)
      this.mensagem = 'Agendamento cancelado.'
      await this.carregar()
    } catch (falha: unknown) {
      this.erro = falha instanceof Error
        ? falha.message
        : 'Não foi possível cancelar o agendamento.'
    } finally {
      this.cancelando = null
      this.detectarMudancas.markForCheck()
    }
  }

  podeCancelar(agendamento: AgendamentoComDetalhes): boolean {
    return (
      this.statusAtivo(agendamento.status) &&
      Date.parse(agendamento.inicio) - this.agora >=
        this.horasCancelamento * 60 * 60 * 1000
    )
  }

  statusAtivo(status: string): boolean {
    return status === 'CONFIRMADO' || status === 'AGUARDANDO_CONFIRMACAO'
  }

  statusLegivel(status: string): string {
    return status.replaceAll('_', ' ').toLocaleLowerCase('pt-BR')
  }

  dataEHora(inicio: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'full',
      timeStyle: 'short',
      hourCycle: 'h23',
    }).format(new Date(inicio))
  }

  preco(valor: number): string {
    return formatarPreco(valor)
  }

  navegarPara(destino: string): void {
    void this.router.navigateByUrl(destino)
  }
}
