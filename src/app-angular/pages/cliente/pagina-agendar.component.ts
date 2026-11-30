/*
  Formulário de agendamento com seleção visual de serviços e horários.
  A disponibilidade e os conflitos continuam sendo validados pelos serviços.
*/
import {
  ChangeDetectorRef,
  Component,
  inject,
  type OnInit,
} from '@angular/core'
import { FormsModule } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'
import type { Procedimento } from '../../../models/Procedimento.ts'
import type { Profissional } from '../../../models/Usuario.ts'
import {
  consultarHorariosDisponiveis,
  criarAgendamento,
  listarProfissionaisAtivos,
  type HorarioDisponivel,
} from '../../../services/servicoAgendamentos.ts'
import { listarProcedimentos } from '../../../services/servicoProcedimentos.ts'
import {
  converterDataBrasileiraParaISO,
  formatarDataBrasileira,
} from '../../../utils/data.ts'
import { formatarPreco } from '../../../utils/moeda.ts'
import { EstadoAutenticacaoService } from '../../servicos/estado-autenticacao.service'
import { AvisoComponent } from '../../componentes/aviso.component'
import { BotaoComponent } from '../../componentes/botao.component'
import { CampoDataComponent } from '../../componentes/campo-data.component'
import { CarregandoComponent } from '../../componentes/carregando.component'
import { CartaoComponent } from '../../componentes/cartao.component'
import { SelecaoComponent } from '../../componentes/selecao.component'
import { TituloSecaoComponent } from '../../componentes/titulo-secao.component'

@Component({
  selector: 'ce-pagina-agendar',
  imports: [
    FormsModule,
    AvisoComponent,
    BotaoComponent,
    CampoDataComponent,
    CarregandoComponent,
    CartaoComponent,
    SelecaoComponent,
    TituloSecaoComponent,
  ],
  template: `
    <main class="pagina">
      <header class="cabecalho">
        <ce-titulo-secao
          titulo="Agendar procedimento"
          descricao="Escolha o procedimento, profissional, data e horário."
          nivel="pagina"
        />
        <ce-botao variante="secundario" (click)="navegarPara('/cliente')">Voltar</ce-botao>
      </header>

      @if (carregando) {
        <ce-carregando texto="Carregando procedimentos..." />
      }
      @if (erro) {
        <ce-aviso [texto]="erro" tom="erro" />
      }
      @if (sucesso) {
        <ce-aviso [texto]="sucesso" tom="sucesso" />
      }

      @if (!carregando) {
        <div class="grade">
          <ce-cartao titulo="1. Escolha do atendimento">
            @if (procedimentos.length === 0) {
              <ce-aviso texto="Não há procedimentos ativos para agendar." />
            } @else {
              <div class="formulario">
                <fieldset class="escolhaProcedimento">
                  <legend>Procedimento</legend>
                  <div class="cartoesProcedimento">
                    @for (item of procedimentos; track item.id) {
                      <ce-botao
                        [variante]="procedimentoId === item.id ? 'primario' : 'secundario'"
                        class="cartaoProcedimento"
                        [class.cartaoSelecionado]="procedimentoId === item.id"
                        [attr.aria-pressed]="procedimentoId === item.id"
                        (click)="selecionarProcedimento(item.id)"
                      >
                        @if (item.imagem) {
                          <img class="imagemProcedimento" [src]="item.imagem" alt="" />
                        } @else {
                          <span class="imagemAusente" aria-hidden="true">Clínica Elegance</span>
                        }
                        <span class="detalhesProcedimento">
                          <strong>{{ item.nome }}</strong>
                          <span>{{ item.descricao }}</span>
                          <span>{{ item.duracaoMinutos }} minutos</span>
                          <strong>{{ preco(item.precoCentavos) }}</strong>
                        </span>
                      </ce-botao>
                    }
                  </div>
                </fieldset>

                <ce-selecao
                  id="profissional"
                  rotulo="Profissional"
                  [opcoes]="opcoesProfissionais"
                  [(ngModel)]="profissionalId"
                  name="profissional"
                  (ngModelChange)="selecionarProfissional($event)"
                />
                @if (profissionalSelecionado?.especialidade) {
                  <p class="especialidade">
                    Especialidade: {{ profissionalSelecionado?.especialidade }}
                  </p>
                }

                <ce-campo-data
                  id="data"
                  rotulo="Data"
                  [required]="true"
                  [min]="limitesData.minimo"
                  [max]="limitesData.maximo"
                  [dica]="dicaData"
                  [(ngModel)]="data"
                  name="data"
                  (ngModelChange)="alterarData($event)"
                />
                <p>Atendimento de segunda a sábado, das 9h às 18h.</p>
              </div>
            }
          </ce-cartao>

          <ce-cartao titulo="2. Horários disponíveis">
            @if (consultando) {
              <ce-carregando texto="Consultando a agenda..." />
            }
            @if (!consultando && horarios.length === 0) {
              <p>Nenhum horário disponível nesta data. Experimente outro dia.</p>
            }
            <div class="horarios">
              @for (horario of horarios; track horario.inicio) {
                <ce-botao
                  [variante]="horarioSelecionado === horario.inicio ? 'primario' : 'secundario'"
                  [class.horarioSelecionado]="horarioSelecionado === horario.inicio"
                  [attr.aria-pressed]="horarioSelecionado === horario.inicio"
                  (click)="horarioSelecionado = horario.inicio"
                >
                  {{ horario.rotulo }}
                </ce-botao>
              }
            </div>
          </ce-cartao>

          <ce-cartao titulo="3. Revisão e confirmação">
            @if (procedimentoSelecionado && profissionalSelecionado && horarioSelecionado) {
              <div class="resumo">
                <p><strong>{{ procedimentoSelecionado.nome }}</strong></p>
                <p>{{ preco(procedimentoSelecionado.precoCentavos) }}</p>
                <p>{{ profissionalSelecionado.nome }}</p>
                <p>{{ dataDoHorario(horarioSelecionado) }} às {{ horaDoHorario(horarioSelecionado) }}</p>
                <p>Duração: {{ procedimentoSelecionado.duracaoMinutos }} minutos</p>
              </div>
            } @else {
              <p>Selecione um horário para revisar os detalhes.</p>
            }
            <div class="acoes">
              <ce-botao
                [disabled]="!horarioSelecionado || processando"
                (click)="confirmarAgendamento()"
              >
                {{ processando ? 'Confirmando...' : 'Confirmar agendamento' }}
              </ce-botao>
              <ce-botao variante="secundario" (click)="navegarPara('/cliente/agendamentos')">
                Meus agendamentos
              </ce-botao>
            </div>
          </ce-cartao>
        </div>
      }
    </main>
  `,
  styleUrl: '../../../pages/cliente/PaginaAgendar.css',
})
export class PaginaAgendarComponent implements OnInit {
  readonly auth = inject(EstadoAutenticacaoService)
  procedimentos: Procedimento[] = []
  profissionais: Profissional[] = []
  procedimentoId = ''
  profissionalId = ''
  data = formatarDataBrasileira(this.dataLocal(new Date(Date.now() + 86_400_000)))
  horarios: HorarioDisponivel[] = []
  horarioSelecionado = ''
  carregando = true
  consultando = false
  processando = false
  erro: string | null = null
  sucesso: string | null = null
  limitesData = this.calcularLimitesData()

  private readonly router = inject(Router)
  private readonly rota = inject(ActivatedRoute)
  private readonly detectarMudancas = inject(ChangeDetectorRef)

  get dataISO(): string | null {
    return converterDataBrasileiraParaISO(this.data)
  }

  get dataDentroDoLimite(): boolean {
    const dataISO = this.dataISO
    return Boolean(
      dataISO &&
      dataISO >= this.limitesData.minimo &&
      dataISO <= this.limitesData.maximo,
    )
  }

  get dicaData(): string {
    if (this.dataISO && !this.dataDentroDoLimite) {
      return `Escolha uma data entre ${formatarDataBrasileira(this.limitesData.minimo)} e ${formatarDataBrasileira(this.limitesData.maximo)}.`
    }
    return 'Formato: DD/MM/AAAA · agendamentos disponíveis nos próximos 60 dias.'
  }

  get opcoesProfissionais(): { valor: string; texto: string }[] {
    return this.profissionais.map((item) => ({ valor: item.id, texto: item.nome }))
  }

  get procedimentoSelecionado(): Procedimento | undefined {
    return this.procedimentos.find((item) => item.id === this.procedimentoId)
  }

  get profissionalSelecionado(): Profissional | undefined {
    return this.profissionais.find((item) => item.id === this.profissionalId)
  }

  ngOnInit(): void {
    void this.carregarOpcoes()
  }

  // Carrega serviços e profissionais que podem receber agendamentos.
  async carregarOpcoes(): Promise<void> {
    try {
      const [procedimentos, profissionais] = await Promise.all([
        listarProcedimentos(),
        listarProfissionaisAtivos(),
      ])
      this.procedimentos = procedimentos.filter((item) => item.ativo)
      this.profissionais = profissionais
      const solicitado = this.rota.snapshot.queryParamMap.get('procedimentoId')
      this.procedimentoId =
        this.procedimentos.find((item) => item.id === solicitado)?.id ??
        this.procedimentos[0]?.id ??
        ''
      this.profissionalId = this.profissionais[0]?.id ?? ''
    } catch (falha: unknown) {
      this.erro = this.mensagemDoErro(falha)
    } finally {
      this.carregando = false
      this.detectarMudancas.markForCheck()
    }

    await this.consultar()
  }

  // Atualiza os horários quando muda o procedimento escolhido.
  selecionarProcedimento(id: string): void {
    this.procedimentoId = id
    this.horarioSelecionado = ''
    void this.consultar()
  }

  // Atualiza os horários quando muda o profissional escolhido.
  selecionarProfissional(id: string): void {
    this.profissionalId = id
    this.horarioSelecionado = ''
    void this.consultar()
  }

  // Valida a data e consulta os horários compatíveis com as escolhas atuais.
  async alterarData(data: string): Promise<void> {
    this.data = data
    this.horarioSelecionado = ''
    await this.consultar()
  }

  async consultar(): Promise<void> {
    const dataISO = this.dataISO
    if (
      !dataISO ||
      !this.dataDentroDoLimite ||
      !this.procedimentoId ||
      !this.profissionalId
    ) {
      this.horarios = []
      this.consultando = false
      return
    }

    this.consultando = true
    this.erro = null
    try {
      this.horarios = await consultarHorariosDisponiveis(
        dataISO,
        this.procedimentoId,
        this.profissionalId,
      )
    } catch (falha: unknown) {
      this.erro = this.mensagemDoErro(falha)
      this.horarios = []
    } finally {
      this.consultando = false
      this.detectarMudancas.markForCheck()
    }
  }

  // Confirma o horário pelo serviço, que verifica conflitos novamente.
  async confirmarAgendamento(): Promise<void> {
    const usuario = this.auth.usuario()
    const dataISO = this.dataISO
    if (!usuario) {
      this.erro = 'Entre na sua conta para confirmar o agendamento.'
      return
    }
    if (!dataISO || !this.dataDentroDoLimite) {
      this.erro = 'Informe uma data válida no formato DD/MM/AAAA dentro do período disponível.'
      return
    }
    if (!this.horarioSelecionado) {
      this.erro = 'Escolha um horário disponível para continuar.'
      return
    }

    this.processando = true
    this.erro = null
    this.sucesso = null
    try {
      await criarAgendamento(
        usuario,
        this.procedimentoId,
        this.profissionalId,
        this.horarioSelecionado,
      )
      this.sucesso = 'Agendamento confirmado. Você já pode consultá-lo em Meus agendamentos.'
      this.horarioSelecionado = ''
      await this.consultar()
    } catch (falha: unknown) {
      this.erro = this.mensagemDoErro(falha)
    } finally {
      this.processando = false
      this.detectarMudancas.markForCheck()
    }
  }

  preco(valor: number): string {
    return formatarPreco(valor)
  }

  dataDoHorario(inicio: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(inicio))
  }

  horaDoHorario(inicio: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(new Date(inicio))
  }

  navegarPara(destino: string): void {
    void this.router.navigateByUrl(destino)
  }

  private calcularLimitesData(): { minimo: string; maximo: string } {
    const hoje = new Date()
    const maximo = new Date(hoje)
    maximo.setDate(maximo.getDate() + 60)
    return { minimo: this.dataLocal(hoje), maximo: this.dataLocal(maximo) }
  }

  private dataLocal(data: Date): string {
    const ano = data.getFullYear()
    const mes = String(data.getMonth() + 1).padStart(2, '0')
    const dia = String(data.getDate()).padStart(2, '0')
    return `${ano}-${mes}-${dia}`
  }

  private mensagemDoErro(erro: unknown): string {
    return erro instanceof Error ? erro.message : 'Não foi possível carregar os horários.'
  }
}
