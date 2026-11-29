import type { Anamnese } from '../models/Anamnese.ts'
import { repositorioAnamneses } from '../repositories/local-storage/repositorios.ts'

export async function obterAnamnese(clienteId: string): Promise<Anamnese | null> {
  return repositorioAnamneses.buscarPorCliente(clienteId)
}

export async function salvarAnamnese(
  clienteId: string,
  respostas: Record<string, string | boolean>,
  autorizacaoMedicaConfirmada: boolean,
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
  }
  const atual = await repositorioAnamneses.buscarPorCliente(clienteId)

  return atual
    ? repositorioAnamneses.atualizar(atual.id, dados)
    : repositorioAnamneses.criar(dados)
}
