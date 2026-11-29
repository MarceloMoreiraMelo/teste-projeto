/*
  servicoAgendamentos.ts
  Consulta horários livres e aplica regras de agendamento.
*/
import { REGRAS_NEGOCIO } from '../config/regrasNegocio.ts'
import type { Agendamento } from '../models/Agendamento.ts'
import type { Profissional, Usuario } from '../models/Usuario.ts'
import type { StatusAgendamento } from '../types/StatusAgendamento.ts'
import {
  repositorioAgendamentos,
  repositorioAnamneses,
  repositorioBloqueios,
  repositorioProcedimentos,
  repositorioUsuarios,
} from '../repositories/local-storage/repositorios.ts'

export class ErroAgendamento extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroAgendamento'
  }
}

export type HorarioDisponivel = {
  inicio: string
  fim: string
  rotulo: string
}

const statusQueOcupamAgenda: StatusAgendamento[] = ['AGUARDANDO_CONFIRMACAO', 'CONFIRMADO']

// Detecta se dois intervalos de atendimento se cruzam.
function intervalosSeSobrepoem(
  inicioA: number,
  fimA: number,
  inicioB: number,
  fimB: number,
): boolean {
  return inicioA < fimB && fimA > inicioB
}

// Monta uma data local com a hora informada.
function dataNoHorario(data: string, minutosDoDia: number): Date {
  const [ano, mes, dia] = data.split('-').map(Number)
  return new Date(ano, mes - 1, dia, Math.floor(minutosDoDia / 60), minutosDoDia % 60, 0, 0)
}

// Converte uma data para ano-mês-dia local.
function dataLocalDaData(data: Date): string {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

// Formata a hora para exibição no relógio de 24 horas.
function formatarHorario(data: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(data)
}

export type AgendamentoComDetalhes = Agendamento & {
  procedimentoNome: string
  profissionalNome: string
}

// Busca os atendimentos pertencentes a um cliente.
export async function listarAgendamentosDoCliente(clienteId: string): Promise<Agendamento[]> {
  const itens = await repositorioAgendamentos.listarPorCliente(clienteId)
  return itens.sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio))
}

// Acrescenta nomes de serviço e profissional aos atendimentos.
export async function listarAgendamentosComDetalhes(clienteId: string): Promise<AgendamentoComDetalhes[]> {
  const [agendamentos, procedimentos, usuarios] = await Promise.all([
    listarAgendamentosDoCliente(clienteId),
    repositorioProcedimentos.listar(),
    repositorioUsuarios.listar(),
  ])

  return agendamentos.map((agendamento) => ({
    ...agendamento,
    procedimentoNome:
      procedimentos.find((item) => item.id === agendamento.procedimentoId)?.nome ??
      'Procedimento removido',
    profissionalNome:
      usuarios.find((item) => item.id === agendamento.profissionalId)?.nome ??
      'Profissional removido',
  }))
}

// Retorna profissionais ativos para marcação.
export async function listarProfissionaisAtivos(): Promise<Profissional[]> {
  const usuarios = await repositorioUsuarios.listar()
  return usuarios.filter(
    (usuario): usuario is Profissional =>
      usuario.perfil === 'PROFISSIONAL' && usuario.ativo && Boolean(usuario.especialidade),
  )
}

// Calcula horários livres considerando duração e conflitos.
export async function consultarHorariosDisponiveis(
  data: string,
  procedimentoId: string,
  profissionalId: string,
): Promise<HorarioDisponivel[]> {
  const dataEscolhida = new Date(`${data}T00:00:00`)

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(data) ||
    Number.isNaN(dataEscolhida.getTime()) ||
    data !== dataLocalDaData(dataEscolhida)
  ) {
    throw new ErroAgendamento('Selecione uma data válida.')
  }
  if (dataEscolhida.getDay() === 0) {
    return []
  }

  const [procedimento, profissional, agendamentos, bloqueios] = await Promise.all([
    repositorioProcedimentos.buscarPorId(procedimentoId),
    repositorioUsuarios.buscarPorId(profissionalId),
    repositorioAgendamentos.listarPorProfissional(profissionalId),
    repositorioBloqueios.listarPorProfissional(profissionalId),
  ])

  if (!procedimento?.ativo) {
    throw new ErroAgendamento('Este procedimento não está disponível para novos agendamentos.')
  }
  if (!profissional?.ativo || profissional.perfil !== 'PROFISSIONAL') {
    throw new ErroAgendamento('Selecione um profissional ativo.')
  }

  const agora = Date.now()
  const inicioDoDia = REGRAS_NEGOCIO.horaInicioAtendimento * 60
  const fimDoDia = REGRAS_NEGOCIO.horaFimAtendimento * 60
  const horarios: HorarioDisponivel[] = []

  for (
    let inicioMinutos = inicioDoDia;
    inicioMinutos + procedimento.duracaoMinutos <= fimDoDia;
    inicioMinutos += REGRAS_NEGOCIO.intervaloAgendaMinutos
  ) {
    const inicio = dataNoHorario(data, inicioMinutos)
    const fim = new Date(inicio.getTime() + procedimento.duracaoMinutos * 60_000)

    if (inicio.getTime() <= agora) {
      continue
    }

    const ocupadoPorAgendamento = agendamentos.some((agendamento) => {
      if (!statusQueOcupamAgenda.includes(agendamento.status)) {
        return false
      }

      return intervalosSeSobrepoem(
        inicio.getTime(),
        fim.getTime(),
        Date.parse(agendamento.inicio),
        Date.parse(agendamento.fim),
      )
    })
    const ocupadoPorBloqueio = bloqueios.some((bloqueio) =>
      intervalosSeSobrepoem(
        inicio.getTime(),
        fim.getTime(),
        Date.parse(bloqueio.inicio),
        Date.parse(bloqueio.fim),
      ),
    )

    if (!ocupadoPorAgendamento && !ocupadoPorBloqueio) {
      horarios.push({
        inicio: inicio.toISOString(),
        fim: fim.toISOString(),
        rotulo: formatarHorario(inicio),
      })
    }
  }

  return horarios
}

// Valida as regras do cliente e grava um horário disponível.
export async function criarAgendamento(
  cliente: Usuario,
  procedimentoId: string,
  profissionalId: string,
  inicio: string,
): Promise<Agendamento> {
  if (cliente.perfil !== 'CLIENTE' || !cliente.ativo) {
    throw new ErroAgendamento('Somente um cliente ativo pode agendar um procedimento.')
  }

  const [procedimento, profissional, anamnese] = await Promise.all([
    repositorioProcedimentos.buscarPorId(procedimentoId),
    repositorioUsuarios.buscarPorId(profissionalId),
    repositorioAnamneses.buscarPorCliente(cliente.id),
  ])

  if (!procedimento?.ativo) {
    throw new ErroAgendamento('Este procedimento não está disponível para novos agendamentos.')
  }
  if (!profissional?.ativo || profissional.perfil !== 'PROFISSIONAL') {
    throw new ErroAgendamento('O profissional selecionado não está disponível.')
  }
  if (!anamnese) {
    throw new ErroAgendamento('Preencha a anamnese antes de agendar um procedimento.')
  }
  if (
    anamnese?.necessitaAutorizacaoMedica &&
    !anamnese.autorizacaoMedicaConfirmada
  ) {
    throw new ErroAgendamento('Atualize a anamnese e confirme a autorização médica antes de agendar.')
  }

  const data = dataLocalDaData(new Date(inicio))
  const horarios = await consultarHorariosDisponiveis(data, procedimentoId, profissionalId)
  const horario = horarios.find((item) => item.inicio === inicio)

  if (!horario) {
    throw new ErroAgendamento('Este horário acabou de ficar indisponível. Escolha outro horário.')
  }

  return repositorioAgendamentos.criar({
    clienteId: cliente.id,
    procedimentoId,
    profissionalId,
    inicio: horario.inicio,
    fim: horario.fim,
    status: 'CONFIRMADO',
    precoCentavos: procedimento.precoCentavos,
  })
}

// Aplica a antecedência mínima ao cancelamento do cliente.
export async function cancelarAgendamento(
  clienteId: string,
  agendamentoId: string,
  agora = Date.now(),
): Promise<Agendamento> {
  const agendamento = await repositorioAgendamentos.buscarPorId(agendamentoId)

  if (!agendamento || agendamento.clienteId !== clienteId) {
    throw new ErroAgendamento('Agendamento não encontrado para este cliente.')
  }
  if (!statusQueOcupamAgenda.includes(agendamento.status)) {
    throw new ErroAgendamento('Somente agendamentos futuros e ativos podem ser cancelados.')
  }

  const horasAteAtendimento = (Date.parse(agendamento.inicio) - agora) / 3_600_000
  if (horasAteAtendimento < REGRAS_NEGOCIO.antecedenciaCancelamentoHoras) {
    throw new ErroAgendamento(
      `O cancelamento deve ser feito com pelo menos ${REGRAS_NEGOCIO.antecedenciaCancelamentoHoras} horas de antecedência.`,
    )
  }

  return repositorioAgendamentos.atualizar(agendamentoId, { status: 'CANCELADO' })
}
