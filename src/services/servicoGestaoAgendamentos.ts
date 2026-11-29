/*
  servicoGestaoAgendamentos.ts
  Aplica permissões e regras administrativas dos atendimentos.
*/
import { REGRAS_NEGOCIO } from '../config/regrasNegocio.ts'
import type { Agendamento } from '../models/Agendamento.ts'
import type { Usuario } from '../models/Usuario.ts'
import {
  repositorioAgendamentos,
  repositorioProcedimentos,
  repositorioUsuarios,
} from '../repositories/local-storage/repositorios.ts'

export type AgendamentoDaClinica = Agendamento & {
  clienteNome: string
  procedimentoNome: string
  profissionalNome: string
}

// Confirma que somente a administração executa esta operação.
function validarAdministrador(usuario: Usuario): void {
  if (usuario.perfil !== 'ADMINISTRADOR') {
    throw new Error('Somente a administração pode gerenciar todos os agendamentos.')
  }
}

// Busca atendimentos e acrescenta nomes para a gestão.
export async function listarAgendamentosDaClinica(
  administrador: Usuario,
): Promise<AgendamentoDaClinica[]> {
  validarAdministrador(administrador)
  const [agendamentos, usuarios, procedimentos] = await Promise.all([
    repositorioAgendamentos.listar(),
    repositorioUsuarios.listar(),
    repositorioProcedimentos.listar(),
  ])
  const nomesUsuarios = new Map(usuarios.map((item) => [item.id, item.nome]))
  const nomesProcedimentos = new Map(procedimentos.map((item) => [item.id, item.nome]))

  return agendamentos
    .map((item) => ({
      ...item,
      clienteNome: nomesUsuarios.get(item.clienteId) ?? 'Cliente não encontrado',
      profissionalNome: nomesUsuarios.get(item.profissionalId) ?? 'Profissional não encontrado',
      procedimentoNome: nomesProcedimentos.get(item.procedimentoId) ?? 'Procedimento removido',
    }))
    .sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio))
}

// Cancela atendimento futuro respeitando a antecedência mínima.
export async function cancelarAgendamentoPelaAdministracao(
  administrador: Usuario,
  agendamentoId: string,
  agora = Date.now(),
): Promise<Agendamento> {
  validarAdministrador(administrador)
  const agendamento = await repositorioAgendamentos.buscarPorId(agendamentoId)
  if (!agendamento) {
    throw new Error('O agendamento selecionado não foi encontrado.')
  }
  if (!['AGUARDANDO_CONFIRMACAO', 'CONFIRMADO'].includes(agendamento.status)) {
    throw new Error('Somente agendamentos ativos podem ser cancelados.')
  }
  if (Date.parse(agendamento.inicio) <= agora) {
    throw new Error('Não é possível cancelar um atendimento que já começou.')
  }
  const horasAteAtendimento = (Date.parse(agendamento.inicio) - agora) / 3_600_000
  if (horasAteAtendimento < REGRAS_NEGOCIO.antecedenciaCancelamentoHoras) {
    throw new Error(
      `O cancelamento deve ser feito com pelo menos ${REGRAS_NEGOCIO.antecedenciaCancelamentoHoras} horas de antecedência.`,
    )
  }
  return repositorioAgendamentos.atualizar(agendamentoId, { status: 'CANCELADO' })
}
