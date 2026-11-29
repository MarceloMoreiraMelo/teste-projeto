/*
  servicoAgenda.ts
  Aplica regras de consulta, bloqueio, liberação e cancelamento da agenda.
*/
import { REGRAS_NEGOCIO } from '../config/regrasNegocio.ts'
import type { Agendamento } from '../models/Agendamento.ts'
import type { BloqueioHorario } from '../models/BloqueioHorario.ts'
import type { Procedimento } from '../models/Procedimento.ts'
import type { Profissional, Usuario } from '../models/Usuario.ts'
import type { StatusAgendamento } from '../types/StatusAgendamento.ts'
import {
  repositorioAgendamentos,
  repositorioBloqueios,
  repositorioProcedimentos,
  repositorioUsuarios,
} from '../repositories/local-storage/repositorios.ts'

const statusQueOcupamAgenda: StatusAgendamento[] = ['AGUARDANDO_CONFIRMACAO', 'CONFIRMADO']

export type AgendamentoDaAgenda = Agendamento & {
  clienteNome: string
  procedimentoNome: string
}

export type AgendaProfissional = {
  profissional: Profissional
  agendamentos: AgendamentoDaAgenda[]
  bloqueios: BloqueioHorario[]
}

// Verifica se dois períodos de tempo têm algum trecho em comum.
function sobrepostos(inicioA: number, fimA: number, inicioB: number, fimB: number): boolean {
  return inicioA < fimB && fimA > inicioB
}

// Confirma que o perfil pode realizar a operação de gestão.
function validarGestor(usuario: Usuario): void {
  if (usuario.perfil !== 'PROFISSIONAL' && usuario.perfil !== 'ADMINISTRADOR') {
    throw new Error('Somente profissionais e administração podem gerenciar a agenda.')
  }
}

// Impede que um profissional altere a agenda de outra pessoa.
function validarAcessoAoProfissional(usuario: Usuario, profissionalId: string): void {
  validarGestor(usuario)
  if (usuario.perfil === 'PROFISSIONAL' && usuario.id !== profissionalId) {
    throw new Error('O profissional só pode gerenciar a própria agenda.')
  }
}

// Localiza e valida um profissional que pode atender.
async function obterProfissionalAtivo(profissionalId: string): Promise<Profissional> {
  const profissional = await repositorioUsuarios.buscarPorId(profissionalId)
  if (!profissional || !profissional.ativo || profissional.perfil !== 'PROFISSIONAL') {
    throw new Error('Selecione um profissional ativo.')
  }
  return {
    ...profissional,
    perfil: 'PROFISSIONAL',
    especialidade: profissional.especialidade ?? 'Profissional',
  }
}

// Gera uma data local sem deslocamento de fuso.
function obterDiaLocal(data: Date): string {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

// Rejeita datas incompletas ou inexistentes.
function validarDataDaAgenda(data: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    throw new Error('Selecione uma data válida para consultar a agenda.')
  }

  const [ano, mes, dia] = data.split('-').map(Number)
  const dataLocal = new Date(ano, mes - 1, dia)
  if (obterDiaLocal(dataLocal) !== data) {
    throw new Error('Selecione uma data válida para consultar a agenda.')
  }
  return dataLocal
}

// Reúne atendimentos e bloqueios respeitando as permissões.
export async function listarAgendaProfissional(
  usuario: Usuario,
  profissionalId: string,
  inicioDaSemana: string,
  fimDaSemana: string,
): Promise<AgendaProfissional> {
  validarAcessoAoProfissional(usuario, profissionalId)
  const profissional = await obterProfissionalAtivo(profissionalId)
  const inicio = validarDataDaAgenda(inicioDaSemana)
  const fim = validarDataDaAgenda(fimDaSemana)
  if (fim < inicio) {
    throw new Error('O período da agenda é inválido.')
  }

  const [agendamentos, bloqueios, procedimentos, usuarios] = await Promise.all([
    repositorioAgendamentos.listarPorProfissional(profissionalId),
    repositorioBloqueios.listarPorProfissional(profissionalId),
    repositorioProcedimentos.listar(),
    repositorioUsuarios.listar(),
  ])
  const limiteInicio = inicio.getTime()
  const limiteFim = fim.getTime() + 24 * 60 * 60 * 1000
  const porIdProcedimento = new Map<string, Procedimento>(
    procedimentos.map((procedimento) => [procedimento.id, procedimento]),
  )
  const nomesUsuarios = new Map(usuarios.map((item) => [item.id, item.nome]))

  return {
    profissional,
    agendamentos: agendamentos
      .filter((item) => {
        const instante = Date.parse(item.inicio)
        return instante >= limiteInicio && instante < limiteFim
      })
      .map((item) => ({
        ...item,
        clienteNome: nomesUsuarios.get(item.clienteId) ?? 'Cliente removido',
        procedimentoNome: porIdProcedimento.get(item.procedimentoId)?.nome ?? 'Procedimento removido',
      }))
      .sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio)),
    bloqueios: bloqueios
      .filter((item) => {
        const fimBloqueio = Date.parse(item.fim)
        const inicioBloqueio = Date.parse(item.inicio)
        return fimBloqueio > limiteInicio && inicioBloqueio < limiteFim
      })
      .sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio)),
  }
}

// Confirma que o período solicitado pode ser bloqueado.
function validarIntervalo(inicioTexto: string, fimTexto: string): { inicio: Date; fim: Date } {
  const inicio = new Date(inicioTexto)
  const fim = new Date(fimTexto)

  if (
    Number.isNaN(inicio.getTime()) ||
    Number.isNaN(fim.getTime()) ||
    inicio.getTime() <= Date.now() ||
    fim <= inicio
  ) {
    throw new Error('Informe um período futuro válido, com início anterior ao fim.')
  }

  if (obterDiaLocal(inicio) !== obterDiaLocal(fim) || inicio.getDay() === 0) {
    throw new Error('O bloqueio deve ocorrer em um único dia, de segunda a sábado.')
  }

  const inicioMinutos = inicio.getHours() * 60 + inicio.getMinutes()
  const fimMinutos = fim.getHours() * 60 + fim.getMinutes()
  const abertura = REGRAS_NEGOCIO.horaInicioAtendimento * 60
  const fechamento = REGRAS_NEGOCIO.horaFimAtendimento * 60

  if (
    inicio.getSeconds() !== 0 ||
    inicio.getMilliseconds() !== 0 ||
    fim.getSeconds() !== 0 ||
    fim.getMilliseconds() !== 0 ||
    inicioMinutos < abertura ||
    fimMinutos > fechamento ||
    inicioMinutos % REGRAS_NEGOCIO.intervaloAgendaMinutos !== 0 ||
    fimMinutos % REGRAS_NEGOCIO.intervaloAgendaMinutos !== 0
  ) {
    throw new Error('Use intervalos de 30 minutos, entre 9h e 18h.')
  }

  return { inicio, fim }
}

// Cria um bloqueio após validar perfil, horário e conflitos.
export async function criarBloqueioAgenda(
  usuario: Usuario,
  profissionalId: string,
  inicioTexto: string,
  fimTexto: string,
  motivo: string,
): Promise<BloqueioHorario> {
  validarAcessoAoProfissional(usuario, profissionalId)
  const profissional = await obterProfissionalAtivo(profissionalId)
  const { inicio, fim } = validarIntervalo(inicioTexto, fimTexto)
  const [agendamentos, bloqueios] = await Promise.all([
    repositorioAgendamentos.listarPorProfissional(profissionalId),
    repositorioBloqueios.listarPorProfissional(profissionalId),
  ])

  const conflitoComAgendamento = agendamentos.some((agendamento) =>
    statusQueOcupamAgenda.includes(agendamento.status) &&
    sobrepostos(
      inicio.getTime(),
      fim.getTime(),
      Date.parse(agendamento.inicio),
      Date.parse(agendamento.fim),
    ),
  )
  if (conflitoComAgendamento) {
    throw new Error('Esse intervalo já possui um atendimento e não pode ser bloqueado.')
  }

  const conflitoComBloqueio = bloqueios.some((bloqueio) =>
    sobrepostos(
      inicio.getTime(),
      fim.getTime(),
      Date.parse(bloqueio.inicio),
      Date.parse(bloqueio.fim),
    ),
  )
  if (conflitoComBloqueio) {
    throw new Error('Esse intervalo já está bloqueado.')
  }

  return repositorioBloqueios.criar({
    profissionalId: profissional.id,
    inicio: inicio.toISOString(),
    fim: fim.toISOString(),
    motivo: motivo.trim() || undefined,
  })
}

// Remove um bloqueio da agenda autorizada.
export async function liberarBloqueioAgenda(
  usuario: Usuario,
  profissionalId: string,
  bloqueioId: string,
): Promise<void> {
  validarAcessoAoProfissional(usuario, profissionalId)
  const bloqueio = await repositorioBloqueios.buscarPorId(bloqueioId)
  if (!bloqueio || bloqueio.profissionalId !== profissionalId) {
    throw new Error('Bloqueio não encontrado nesta agenda.')
  }
  await repositorioBloqueios.excluir(bloqueioId)
}

// Cancela um atendimento futuro pela área de gestão.
export async function cancelarAgendamentoGerenciado(
  usuario: Usuario,
  profissionalId: string,
  agendamentoId: string,
): Promise<Agendamento> {
  validarAcessoAoProfissional(usuario, profissionalId)
  const agendamento = await repositorioAgendamentos.buscarPorId(agendamentoId)
  if (!agendamento || agendamento.profissionalId !== profissionalId) {
    throw new Error('Agendamento não encontrado nesta agenda.')
  }
  if (!statusQueOcupamAgenda.includes(agendamento.status)) {
    throw new Error('Este agendamento não está ativo e não pode ser cancelado.')
  }
  if (Date.parse(agendamento.inicio) <= Date.now()) {
    throw new Error('Não é possível cancelar um atendimento que já começou.')
  }
  return repositorioAgendamentos.atualizar(agendamentoId, { status: 'CANCELADO' })
}
