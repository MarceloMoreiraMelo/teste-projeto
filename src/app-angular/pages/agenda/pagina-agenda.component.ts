/*
  Mostra a agenda profissional e permite bloquear horários e cancelar atendimentos.
*/
import { ChangeDetectorRef, Component, inject } from '@angular/core'
import { FormsModule, type NgForm } from '@angular/forms'
import { Router } from '@angular/router'
import type { BloqueioHorario } from '../../../models/BloqueioHorario.ts'
import type { Profissional } from '../../../models/Usuario.ts'
import type { StatusAgendamento } from '../../../types/StatusAgendamento.ts'
import {
  cancelarAgendamentoGerenciado,
  criarBloqueioAgenda,
  liberarBloqueioAgenda,
  listarAgendaProfissional,
  type AgendaProfissional,
} from '../../../services/servicoAgenda.ts'
import { listarProfissionaisAtivos } from '../../../services/servicoAgendamentos.ts'
import { converterDataBrasileiraParaISO, formatarDataBrasileira } from '../../../utils/data.ts'
import { AvisoComponent } from '../../componentes/aviso.component'
import { BotaoComponent } from '../../componentes/botao.component'
import { CampoDataComponent } from '../../componentes/campo-data.component'
import { CartaoComponent } from '../../componentes/cartao.component'
import { CampoTextoComponent } from '../../componentes/campo-texto.component'
import { SelecaoComponent } from '../../componentes/selecao.component'
import { TituloSecaoComponent } from '../../componentes/titulo-secao.component'
import { EstadoAutenticacaoService } from '../../servicos/estado-autenticacao.service'

type ModoVisualizacao = 'dia' | 'semana'
type DiaAgenda = {
  data: Date
  agendamentos: NonNullable<AgendaProfissional>['agendamentos']
  bloqueios: BloqueioHorario[]
}

function dataLocal(data: Date): string {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

function dataDoCampo(valor: string): Date {
  const [ano, mes, dia] = valor.split('-').map(Number)
  return new Date(ano, mes - 1, dia)
}

function dataDaSemana(data: Date): Date[] {
  const segunda = new Date(data.getFullYear(), data.getMonth(), data.getDate())
  segunda.setDate(segunda.getDate() - ((segunda.getDay() + 6) % 7))
  if (data.getDay() === 0) segunda.setDate(segunda.getDate() + 7)
  return Array.from({ length: 6 }, (_, indice) => {
    const dia = new Date(segunda)
    dia.setDate(segunda.getDate() + indice)
    return dia
  })
}

function gerarHorarios(inicioMinutos: number, fimMinutos: number): string[] {
  const horarios: string[] = []
  for (let minutos = inicioMinutos; minutos <= fimMinutos; minutos += 30) {
    horarios.push(
      `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`,
    )
  }
  return horarios
}

function mascararHorario(valor: string): string {
  const digitos = valor.replace(/\D/g, '').slice(0, 4)
  return digitos.length > 2 ? `${digitos.slice(0, 2)}:${digitos.slice(2)}` : digitos
}

@Component({
  selector: 'ce-pagina-agenda',
  imports: [
    FormsModule,
    AvisoComponent,
    BotaoComponent,
    CampoDataComponent,
    CartaoComponent,
    CampoTextoComponent,
    SelecaoComponent,
    TituloSecaoComponent,
  ],
  template: `
    <main class="pagina">
      <header class="cabecalho">
        <ce-titulo-secao
          [titulo]="auth.usuario()?.perfil === 'ADMINISTRADOR' ? 'Agenda da clínica' : 'Minha agenda'"
          descricao="Consulte atendimentos e gerencie os horários bloqueados."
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
      @if (auth.usuario()?.perfil === 'ADMINISTRADOR') {
        <div class="selecionarProfissional">
          <ce-selecao
            id="profissional-agenda"
            rotulo="Profissional"
            [opcoes]="profissionais.map(opcaoProfissional)"
            [(ngModel)]="profissionalId"
            name="profissionalId"
            (ngModelChange)="carregar()"
          />
        </div>
      }

      @if (carregando) {
        <p role="status">Carregando agenda...</p>
      } @else if (auth.usuario()?.perfil === 'ADMINISTRADOR' && profissionais.length === 0) {
        <p>Nenhum profissional ativo. Cadastre ou ative um profissional para consultar a agenda.</p>
      } @else if (agenda) {
        <section class="conteudoAgenda" aria-label="Consulta à agenda">
          <ce-cartao [titulo]="'Agenda de ' + agenda.profissional.nome">
            <div class="controlesAgenda">
              <ce-campo-data
                id="data-agenda"
                rotulo="Data de referência"
                [required]="true"
                [(ngModel)]="dataSelecionada"
                name="dataSelecionada"
                (ngModelChange)="carregar()"
              />
              <div class="navegacaoSemana" aria-label="Navegar pelas semanas">
                <ce-botao variante="secundario" tamanho="pequeno" (click)="alterarSemana(-1)">
                  Semana anterior
                </ce-botao>
                <ce-botao variante="secundario" tamanho="pequeno" (click)="irParaHoje()">Hoje</ce-botao>
                <ce-botao variante="secundario" tamanho="pequeno" (click)="alterarSemana(1)">
                  Próxima semana
                </ce-botao>
              </div>
              <div class="alternarModo" role="group" aria-label="Visualização da agenda">
                <ce-botao
                  [variante]="modo === 'dia' ? 'primario' : 'secundario'"
                  [aria-pressed]="modo === 'dia'"
                  (click)="modo = 'dia'"
                >Dia</ce-botao>
                <ce-botao
                  [variante]="modo === 'semana' ? 'primario' : 'secundario'"
                  [aria-pressed]="modo === 'semana'"
                  (click)="modo = 'semana'"
                >Semana</ce-botao>
              </div>
            </div>

            <div class="listaDias">
              @for (dia of dias; track dataLocal(dia.data)) {
                <section class="dia">
                  <h4>{{ formatarDataCompleta(dataLocal(dia.data)) }}</h4>
                  @if (dia.agendamentos.length === 0 && dia.bloqueios.length === 0) {
                    <p class="diaVazio">Sem atendimentos ou bloqueios.</p>
                  }
                  @for (item of dia.agendamentos; track item.id) {
                    <article class="itemAgenda" [class.itemCancelado]="item.status === 'CANCELADO'">
                      <div class="horaAgenda">
                        <strong>{{ formatarHora(item.inicio) }}</strong>
                        <span>{{ formatarHora(item.fim) }}</span>
                      </div>
                      <div class="detalhesAgenda">
                        <strong>{{ item.procedimentoNome }}</strong>
                        <span>Cliente: {{ item.clienteNome }}</span>
                        <span>Status: {{ nomeStatus(item.status) }}</span>
                      </div>
                      @if (podeCancelar(item.status, item.inicio)) {
                        <ce-botao
                          variante="secundario"
                          tamanho="pequeno"
                          (click)="cancelarAgendamento(item.id)"
                        >Cancelar</ce-botao>
                      }
                    </article>
                  }
                  @for (bloqueio of dia.bloqueios; track bloqueio.id) {
                    <article class="itemBloqueio">
                      <div class="horaAgenda">
                        <strong>{{ formatarHora(bloqueio.inicio) }}</strong>
                        <span>{{ formatarHora(bloqueio.fim) }}</span>
                      </div>
                      <div class="detalhesAgenda">
                        <strong>Horário bloqueado</strong>
                        <span>{{ bloqueio.motivo || 'Indisponibilidade' }}</span>
                      </div>
                      <ce-botao variante="secundario" tamanho="pequeno" (click)="removerBloqueio(bloqueio)">
                        Liberar
                      </ce-botao>
                    </article>
                  }
                </section>
              }
            </div>
          </ce-cartao>

          <ce-cartao titulo="Bloquear um horário">
            <form #formBloqueio="ngForm" class="formularioBloqueio" (ngSubmit)="enviarBloqueio(formBloqueio)">
              <ce-campo-data
                id="data-bloqueio"
                rotulo="Data"
                [required]="true"
                [(ngModel)]="dataBloqueio"
                name="dataBloqueio"
              />
              <div class="campo">
                <label class="rotulo" for="inicio-bloqueio">Início (HH:mm)</label>
                <input
                  id="inicio-bloqueio"
                  class="entrada"
                  inputmode="numeric"
                  placeholder="09:00"
                  maxlength="5"
                  pattern="([01]\\d|2[0-3]):[0-5]\\d"
                  title="Use o formato de 24 horas, de 00:00 a 23:59."
                  required
                  [(ngModel)]="horaInicio"
                  name="horaInicio"
                  (ngModelChange)="selecionarHoraInicio($event)"
                />
              </div>
              <details class="seletorHorarios">
                <summary>Escolher início entre horários disponíveis</summary>
                <div class="opcoesHorario" role="group" aria-label="Horários de início">
                  @for (horario of horariosInicio; track horario) {
                    <ce-botao
                      [variante]="horaInicio === horario ? 'primario' : 'secundario'"
                      tamanho="pequeno"
                      [aria-pressed]="horaInicio === horario"
                      (click)="selecionarHoraInicio(horario)"
                    >{{ horario }}</ce-botao>
                  }
                </div>
              </details>
              <div class="campo">
                <label class="rotulo" for="fim-bloqueio">Fim (HH:mm)</label>
                <input
                  id="fim-bloqueio"
                  class="entrada"
                  inputmode="numeric"
                  placeholder="09:30"
                  maxlength="5"
                  pattern="([01]\\d|2[0-3]):[0-5]\\d"
                  title="Use o formato de 24 horas, de 00:00 a 23:59."
                  required
                  [(ngModel)]="horaFim"
                  name="horaFim"
                  (ngModelChange)="horaFim = mascararHorario($event)"
                />
              </div>
              <details class="seletorHorarios">
                <summary>Escolher fim entre horários disponíveis</summary>
                <div class="opcoesHorario" role="group" aria-label="Horários de término">
                  @for (horario of horariosFim; track horario) {
                    <ce-botao
                      [variante]="horaFim === horario ? 'primario' : 'secundario'"
                      tamanho="pequeno"
                      [aria-pressed]="horaFim === horario"
                      (click)="horaFim = horario"
                    >{{ horario }}</ce-botao>
                  }
                </div>
              </details>
              <ce-campo-texto
                id="motivo-bloqueio"
                rotulo="Motivo (opcional)"
                [maxLength]="100"
                [(ngModel)]="motivo"
                name="motivo"
              />
              <p class="ajudaBloqueio">
                Horários no formato 24 horas. Bloqueios futuros, de segunda a sábado,
                entre 9h e 18h, em intervalos de 30 minutos.
              </p>
              <ce-botao type="submit" [disabled]="processando || !profissionalId || !!formBloqueio.invalid">
                {{ processando ? 'Salvando...' : 'Bloquear horário' }}
              </ce-botao>
            </form>
          </ce-cartao>
        </section>
      }
    </main>
  `,
  styleUrl: '../../../pages/agenda/PaginaAgenda.css',
})
export class PaginaAgendaComponent {
  readonly auth = inject(EstadoAutenticacaoService)
  readonly agora = Date.now()
  readonly horariosInicio = gerarHorarios(9 * 60, 17 * 60 + 30)
  private readonly router = inject(Router)
  private readonly detectarMudancas = inject(ChangeDetectorRef)

  profissionais: Profissional[] = []
  profissionalId = ''
  readonly hojeISO = dataLocal(new Date())
  dataSelecionada = formatarDataBrasileira(this.hojeISO)
  dataBloqueio = formatarDataBrasileira(this.dataInicialBloqueio())
  horaInicio = '09:00'
  horaFim = '09:30'
  motivo = ''
  modo: ModoVisualizacao = 'dia'
  agenda: AgendaProfissional | null = null
  carregando = true
  processando = false
  erro: string | null = null
  mensagem: string | null = null

  constructor() {
    void this.carregar()
  }

  get horariosFim(): string[] {
    return gerarHorarios(9 * 60 + 30, 18 * 60).filter((horario) => horario > this.horaInicio)
  }

  get dias(): DiaAgenda[] {
    const iso = converterDataBrasileiraParaISO(this.dataSelecionada) ?? this.hojeISO
    const selecionada = dataDoCampo(iso)
    const semana = dataDaSemana(selecionada)
    const visiveis = this.modo === 'dia' ? [selecionada] : semana
    return visiveis.map((dia) => {
      const inicioDia = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate()).getTime()
      const fimDia = inicioDia + 24 * 60 * 60 * 1000
      return {
        data: dia,
        agendamentos: (this.agenda?.agendamentos ?? []).filter((item) => {
          const instante = Date.parse(item.inicio)
          return instante >= inicioDia && instante < fimDia
        }),
        bloqueios: (this.agenda?.bloqueios ?? []).filter((item) => {
          const inicio = Date.parse(item.inicio)
          const fim = Date.parse(item.fim)
          return inicio < fimDia && fim > inicioDia
        }),
      }
    })
  }

  private dataInicialBloqueio(): string {
    const data = new Date()
    data.setDate(data.getDate() + 1)
    while (data.getDay() === 0) data.setDate(data.getDate() + 1)
    return dataLocal(data)
  }

  opcaoProfissional(profissional: Profissional): { valor: string; texto: string } {
    return { valor: profissional.id, texto: profissional.nome }
  }

  dataLocal(data: Date): string {
    return dataLocal(data)
  }

  mascararHorario(valor: string): string {
    return mascararHorario(valor)
  }

  selecionarHoraInicio(horario: string): void {
    this.horaInicio = mascararHorario(horario)
    if (this.horaFim <= horario) {
      const proximo = gerarHorarios(9 * 60 + 30, 18 * 60).find((opcao) => opcao > horario)
      if (proximo) this.horaFim = proximo
    }
  }

  async carregar(): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario) return
    this.erro = null
    this.carregando = true
    try {
      const lista = await listarProfissionaisAtivos()
      let id = this.profissionalId
      if (usuario.perfil === 'ADMINISTRADOR') {
        this.profissionais = lista
        if (!id || !lista.some((item) => item.id === id)) {
          id = lista[0]?.id ?? ''
          this.profissionalId = id
        }
      } else {
        id = usuario.id
        this.profissionais = lista.filter((item) => item.id === id)
        this.profissionalId = id
      }

      const dataISO = converterDataBrasileiraParaISO(this.dataSelecionada)
      if (!dataISO) {
        this.erro = 'Informe uma data válida no formato DD/MM/AAAA.'
        this.agenda = null
        return
      }
      if (!id) {
        this.agenda = null
        return
      }

      const semana = dataDaSemana(dataDoCampo(dataISO))
      this.agenda = await listarAgendaProfissional(usuario, id, dataLocal(semana[0]), dataLocal(semana[5]))
    } catch (falha: unknown) {
      this.erro = falha instanceof Error ? falha.message : 'Não foi possível carregar a agenda.'
      this.agenda = null
    } finally {
      this.carregando = false
      this.detectarMudancas.markForCheck()
    }
  }

  async enviarBloqueio(formulario: NgForm): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario || !this.profissionalId || formulario.invalid) return
    this.erro = null
    this.mensagem = null
    this.processando = true
    try {
      const dataISO = converterDataBrasileiraParaISO(this.dataBloqueio)
      if (!dataISO) throw new Error('Informe uma data válida no formato DD/MM/AAAA.')
      const formatoValido = /^([01]\d|2[0-3]):[0-5]\d$/
      if (!formatoValido.test(this.horaInicio) || !formatoValido.test(this.horaFim)) {
        throw new Error('Informe os horários no formato de 24 horas, entre 00:00 e 23:59.')
      }
      const inicio = new Date(`${dataISO}T${this.horaInicio}:00`)
      const fim = new Date(`${dataISO}T${this.horaFim}:00`)
      await criarBloqueioAgenda(usuario, this.profissionalId, inicio.toISOString(), fim.toISOString(), this.motivo)
      this.mensagem = 'Horário bloqueado. Ele não aparecerá para novos agendamentos.'
      this.motivo = ''
      await this.carregar()
    } catch (falha: unknown) {
      this.erro = falha instanceof Error ? falha.message : 'Não foi possível bloquear o horário.'
    } finally {
      this.processando = false
      this.detectarMudancas.markForCheck()
    }
  }

  async removerBloqueio(bloqueio: BloqueioHorario): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario || !this.profissionalId || !window.confirm('Deseja liberar este horário?')) return
    this.erro = null
    this.mensagem = null
    try {
      await liberarBloqueioAgenda(usuario, this.profissionalId, bloqueio.id)
      this.mensagem = 'Horário liberado para novos agendamentos.'
      await this.carregar()
    } catch (falha: unknown) {
      this.erro = falha instanceof Error ? falha.message : 'Não foi possível liberar o horário.'
    }
    this.detectarMudancas.markForCheck()
  }

  async cancelarAgendamento(agendamentoId: string): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario || !this.profissionalId || !window.confirm('Deseja cancelar este atendimento?')) return
    this.erro = null
    this.mensagem = null
    try {
      await cancelarAgendamentoGerenciado(usuario, this.profissionalId, agendamentoId)
      this.mensagem = 'Atendimento cancelado.'
      await this.carregar()
    } catch (falha: unknown) {
      this.erro = falha instanceof Error ? falha.message : 'Não foi possível cancelar o atendimento.'
    }
    this.detectarMudancas.markForCheck()
  }

  alterarSemana(direcao: number): void {
    const iso = converterDataBrasileiraParaISO(this.dataSelecionada) ?? this.hojeISO
    const novaData = dataDoCampo(iso)
    novaData.setDate(novaData.getDate() + direcao * 7)
    this.dataSelecionada = formatarDataBrasileira(dataLocal(novaData))
    void this.carregar()
  }

  irParaHoje(): void {
    this.dataSelecionada = formatarDataBrasileira(this.hojeISO)
    void this.carregar()
  }

  formatarDataCompleta(data: string): string {
    return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' }).format(dataDoCampo(data))
  }

  formatarHora(data: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(new Date(data))
  }

  nomeStatus(status: StatusAgendamento): string {
    return status.replaceAll('_', ' ').toLocaleLowerCase('pt-BR')
  }

  statusAtivo(status: StatusAgendamento): boolean {
    return status === 'AGUARDANDO_CONFIRMACAO' || status === 'CONFIRMADO'
  }

  podeCancelar(status: StatusAgendamento, inicio: string): boolean {
    return this.statusAtivo(status) && Date.parse(inicio) > this.agora
  }

  voltar(): void {
    void this.router.navigateByUrl(this.auth.usuario()?.perfil === 'PROFISSIONAL'
      ? '/profissional'
      : '/administrador')
  }
}
