/*
  Permite que a administração consulte e cancele atendimentos da clínica.
*/
import { ChangeDetectorRef, Component, inject } from '@angular/core'
import { Router } from '@angular/router'
import type { StatusAgendamento } from '../../../types/StatusAgendamento.ts'
import {
  cancelarAgendamentoPelaAdministracao,
  listarAgendamentosDaClinica,
  type AgendamentoDaClinica,
} from '../../../services/servicoGestaoAgendamentos.ts'
import { formatarPreco } from '../../../utils/moeda.ts'
import { REGRAS_NEGOCIO } from '../../../config/regrasNegocio.ts'
import { AvisoComponent } from '../../componentes/aviso.component'
import { BotaoComponent } from '../../componentes/botao.component'
import { CartaoComponent } from '../../componentes/cartao.component'
import { TituloSecaoComponent } from '../../componentes/titulo-secao.component'
import { EstadoAutenticacaoService } from '../../servicos/estado-autenticacao.service'

@Component({
  selector: 'ce-pagina-agendamentos-clinica',
  imports: [AvisoComponent, BotaoComponent, CartaoComponent, TituloSecaoComponent],
  template: `
    <main class="pagina">
      <header class="cabecalho">
        <ce-titulo-secao
          titulo="Agendamentos da clínica"
          descricao="Consulte os atendimentos de todos os profissionais e gerencie cancelamentos."
          nivel="pagina"
        />
        <ce-botao variante="secundario" (click)="voltar()">Voltar</ce-botao>
      </header>
      @if (erro) {
        <ce-aviso [texto]="erro" tom="erro" />
      }
      @if (mensagem) {
        <ce-aviso [texto]="mensagem" tom="sucesso" />
      }
      @if (carregando) {
        <p role="status">Carregando agendamentos...</p>
      } @else {
        <ce-cartao titulo="Atendimentos e histórico">
          @if (agendamentos.length) {
            <div class="lista">
              @for (item of agendamentos; track item.id) {
                <article class="linha">
                  <div class="detalhes">
                    <strong>{{ item.procedimentoNome }}</strong>
                    <span>{{ dataEHora(item.inicio) }}</span>
                    <span>Cliente: {{ item.clienteNome }}</span>
                    <span>Profissional: {{ item.profissionalNome }}</span>
                    <span>Status: {{ nomeStatus(item.status) }}</span>
                    @if (item.precoCentavos !== undefined) {
                      <span>Valor registrado: {{ formatarPreco(item.precoCentavos) }}</span>
                    }
                  </div>
                  @if (podeCancelar(item)) {
                    <ce-botao
                      variante="secundario"
                      tamanho="pequeno"
                      [disabled]="cancelando === item.id"
                      (click)="cancelar(item)"
                    >
                      {{ cancelando === item.id ? 'Cancelando...' : 'Cancelar atendimento' }}
                    </ce-botao>
                  }
                </article>
              }
            </div>
          } @else {
            <p>Nenhum agendamento encontrado. Os atendimentos cadastrados aparecerão aqui.</p>
          }
          <p class="nota">
            Cancelamentos administrativos também respeitam a antecedência mínima de
            {{ horasCancelamento }} horas.
          </p>
        </ce-cartao>
      }
    </main>
  `,
  styleUrl: '../../../pages/gestao/PaginaAgendamentosClinica.css',
})
export class PaginaAgendamentosClinicaComponent {
  readonly formatarPreco = formatarPreco
  readonly horasCancelamento = REGRAS_NEGOCIO.antecedenciaCancelamentoHoras
  private readonly auth = inject(EstadoAutenticacaoService)
  private readonly router = inject(Router)
  private readonly detectarMudancas = inject(ChangeDetectorRef)

  agendamentos: AgendamentoDaClinica[] = []
  carregando = true
  cancelando: string | null = null
  erro: string | null = null
  mensagem: string | null = null
  private readonly agora = Date.now()

  constructor() {
    void this.carregar()
  }

  private async carregar(): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario) return
    this.erro = null
    try {
      this.agendamentos = await listarAgendamentosDaClinica(usuario)
    } catch (falha: unknown) {
      this.erro = falha instanceof Error
        ? falha.message
        : 'Não foi possível consultar os agendamentos.'
    } finally {
      this.carregando = false
      this.detectarMudancas.markForCheck()
    }
  }

  podeCancelar(item: AgendamentoDaClinica): boolean {
    return (item.status === 'CONFIRMADO' || item.status === 'AGUARDANDO_CONFIRMACAO')
      && Date.parse(item.inicio) > this.agora
  }

  async cancelar(item: AgendamentoDaClinica): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario || !window.confirm(`Deseja cancelar o atendimento de ${item.clienteNome}?`)) return

    this.erro = null
    this.mensagem = null
    this.cancelando = item.id
    try {
      await cancelarAgendamentoPelaAdministracao(usuario, item.id)
      this.mensagem = 'Agendamento cancelado. O histórico foi preservado.'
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

  dataEHora(inicio: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'full',
      timeStyle: 'short',
      hourCycle: 'h23',
    }).format(new Date(inicio))
  }

  nomeStatus(status: StatusAgendamento): string {
    return status.replaceAll('_', ' ').toLocaleLowerCase('pt-BR')
  }

  voltar(): void {
    void this.router.navigateByUrl('/administrador')
  }
}
