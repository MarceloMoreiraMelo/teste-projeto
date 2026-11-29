/*
  servicoClientesProfissional.ts
  Lista clientes com vínculo de atendimento do profissional.
*/
import type { Agendamento } from '../models/Agendamento.ts'
import type { Usuario } from '../models/Usuario.ts'
import {
  repositorioAnamneses,
  repositorioAgendamentos,
  repositorioProcedimentos,
  repositorioUsuarios,
} from '../repositories/local-storage/repositorios.ts'

export type ClienteVinculado = {
  clienteId: string
  nome: string
  ultimoAtendimento: string
  ultimoProcedimento: string
  totalAtendimentos: number
  anamneseCompartilhada: boolean
}

// Agrupa clientes com atendimentos válidos do profissional.
export async function listarClientesVinculados(
  profissional: Usuario,
): Promise<ClienteVinculado[]> {
  if (profissional.perfil !== 'PROFISSIONAL' || !profissional.ativo) {
    throw new Error('Somente um profissional ativo pode consultar seus clientes.')
  }

  const [agendamentos, usuarios, procedimentos, anamneses] = await Promise.all([
    repositorioAgendamentos.listarPorProfissional(profissional.id),
    repositorioUsuarios.listar(),
    repositorioProcedimentos.listar(),
    repositorioAnamneses.listar(),
  ])
  const clientesPorId = new Map(usuarios
    .filter((item) => item.perfil === 'CLIENTE')
    .map((item) => [item.id, item]))
  const procedimentosPorId = new Map(procedimentos.map((item) => [item.id, item.nome]))
  const consentimentoPorCliente = new Map(
    anamneses.map((item) => [item.clienteId, item.autorizacaoCompartilhamentoProfissional === true]),
  )
  const agendamentosAtivosOuConcluidos = agendamentos.filter(
    (item) => item.status === 'CONFIRMADO' || item.status === 'CONCLUIDO',
  )
  const porCliente = new Map<string, Agendamento[]>()

  for (const agendamento of agendamentosAtivosOuConcluidos) {
    const lista = porCliente.get(agendamento.clienteId) ?? []
    lista.push(agendamento)
    porCliente.set(agendamento.clienteId, lista)
  }

  return Array.from(porCliente, ([clienteId, itens]) => {
    const maisRecente = itens.reduce((ultimo, item) =>
      Date.parse(item.inicio) > Date.parse(ultimo.inicio) ? item : ultimo,
    )
    return {
      clienteId,
      nome: clientesPorId.get(clienteId)?.nome ?? 'Cliente não encontrado',
      ultimoAtendimento: maisRecente.inicio,
      ultimoProcedimento: procedimentosPorId.get(maisRecente.procedimentoId) ?? 'Procedimento removido',
      totalAtendimentos: itens.length,
      anamneseCompartilhada: consentimentoPorCliente.get(clienteId) === true,
    }
  }).sort((a, b) => Date.parse(b.ultimoAtendimento) - Date.parse(a.ultimoAtendimento))
}
