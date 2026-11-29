/*
  servicoAnamnese.ts
  Salva a ficha e controla o acesso autorizado do profissional.
*/
import type { Anamnese } from '../models/Anamnese.ts'
import type { Usuario } from '../models/Usuario.ts'
import {
  repositorioAnamneses,
  repositorioAgendamentos,
  repositorioUsuarios,
} from '../repositories/local-storage/repositorios.ts'

export type AnamneseProfissional = {
  clienteNome: string
  anamnese: Anamnese
}

// Busca a ficha demonstrativa de um cliente.
export async function obterAnamnese(clienteId: string): Promise<Anamnese | null> {
  return repositorioAnamneses.buscarPorCliente(clienteId)
}

// Valida e grava respostas e autorização de compartilhamento.
export async function salvarAnamnese(
  clienteId: string,
  respostas: Record<string, string | boolean>,
  autorizacaoMedicaConfirmada: boolean,
  autorizacaoCompartilhamentoProfissional: boolean,
): Promise<Anamnese> {
  const possuiRestricao = respostas.possuiRestricao === true
  const descricaoRestricao = respostas.descricaoRestricao

  if (possuiRestricao && (typeof descricaoRestricao !== 'string' || !descricaoRestricao.trim())) {
    throw new Error('Descreva a restrição de saúde informada.')
  }

  const dados = {
    clienteId,
    respostas,
    necessitaAutorizacaoMedica: possuiRestricao,
    autorizacaoMedicaConfirmada: possuiRestricao && autorizacaoMedicaConfirmada,
    autorizacaoCompartilhamentoProfissional,
  }
  const atual = await repositorioAnamneses.buscarPorCliente(clienteId)

  return atual
    ? repositorioAnamneses.atualizar(atual.id, dados)
    : repositorioAnamneses.criar(dados)
}

// Autoriza a leitura somente com vínculo e consentimento.
export async function obterAnamneseParaProfissional(
  profissional: Usuario,
  clienteId: string,
): Promise<AnamneseProfissional> {
  if (profissional.perfil !== 'PROFISSIONAL' || !profissional.ativo) {
    throw new Error('Somente um profissional ativo pode consultar anamneses.')
  }

  const [agendamentos, cliente, anamnese] = await Promise.all([
    repositorioAgendamentos.listarPorProfissional(profissional.id),
    repositorioUsuarios.buscarPorId(clienteId),
    repositorioAnamneses.buscarPorCliente(clienteId),
  ])
  const possuiVinculo = agendamentos.some((item) =>
    item.clienteId === clienteId &&
    (item.status === 'CONFIRMADO' || item.status === 'CONCLUIDO'),
  )
  if (!possuiVinculo || !cliente || cliente.perfil !== 'CLIENTE') {
    throw new Error('Não há atendimento confirmado ou concluído que autorize esta consulta.')
  }
  if (!anamnese || anamnese.autorizacaoCompartilhamentoProfissional !== true) {
    throw new Error('O cliente ainda não autorizou o compartilhamento da anamnese com o profissional.')
  }

  return { clienteNome: cliente.nome, anamnese }
}
