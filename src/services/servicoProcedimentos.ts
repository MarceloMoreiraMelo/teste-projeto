/*
  servicoProcedimentos.ts
  Valida e salva serviços sem depender das telas.
*/
import type { Procedimento } from '../models/Procedimento.ts'
import type { Usuario } from '../models/Usuario.ts'
import { repositorioProcedimentos } from '../repositories/local-storage/repositorios.ts'

// Confirma que o perfil pode realizar a operação de gestão.
function validarGestor(usuario: Usuario) {
  if (usuario.perfil !== 'ADMINISTRADOR' && usuario.perfil !== 'PROFISSIONAL') {
    throw new Error('Somente administração e profissionais podem gerenciar procedimentos.')
  }
}

// Verifica campos obrigatórios e duração do serviço.
function validarDados(nome: string, descricao: string, duracaoMinutos: number) {
  if (!nome.trim() || !descricao.trim()) {
    throw new Error('Preencha o nome e a descrição do procedimento.')
  }
  if (!Number.isInteger(duracaoMinutos) || duracaoMinutos < 15 || duracaoMinutos > 480) {
    throw new Error('A duração deve ser um número inteiro entre 15 e 480 minutos.')
  }
}

// Impede valores fora dos limites demonstrativos.
function validarPreco(precoCentavos: number) {
  if (!Number.isInteger(precoCentavos) || precoCentavos < 100 || precoCentavos > 100_000_000) {
    throw new Error('Informe um preço entre R$ 1,00 e R$ 1.000.000,00.')
  }
}

// Aceita somente formatos e tamanhos permitidos.
function validarImagem(imagem: string | null) {
  if (imagem === null) return

  const imagemLocal = imagem.startsWith('/')
  const imagemEnviada =
    /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(imagem) &&
    imagem.length <= 1_500_000

  if (!imagemLocal && !imagemEnviada) {
    throw new Error('A imagem precisa ser JPG, PNG ou WebP, e ter no máximo 1 MB.')
  }
}

// Busca os procedimentos cadastrados.
export async function listarProcedimentos(): Promise<Procedimento[]> {
  return repositorioProcedimentos.listar()
}

// Valida e grava um serviço novo ou atualizado.
export async function salvarProcedimento(
  usuario: Usuario,
  dados: {
    id?: string
    nome: string
    descricao: string
    duracaoMinutos: number
    precoCentavos: number
    imagem: string | null
  },
): Promise<Procedimento> {
  validarGestor(usuario)
  validarDados(dados.nome, dados.descricao, dados.duracaoMinutos)
  validarPreco(dados.precoCentavos)
  validarImagem(dados.imagem)

  if (dados.id) {
    return repositorioProcedimentos.atualizar(dados.id, {
      nome: dados.nome.trim(),
      descricao: dados.descricao.trim(),
      duracaoMinutos: dados.duracaoMinutos,
      precoCentavos: dados.precoCentavos,
      imagem: dados.imagem,
      ativo: true,
    })
  }

  return repositorioProcedimentos.criar({
    nome: dados.nome.trim(),
    descricao: dados.descricao.trim(),
    duracaoMinutos: dados.duracaoMinutos,
    precoCentavos: dados.precoCentavos,
    imagem: dados.imagem,
    ativo: true,
  })
}

// Desativa o serviço sem apagar seu histórico.
export async function excluirProcedimento(usuario: Usuario, procedimentoId: string): Promise<Procedimento> {
  validarGestor(usuario)
  return repositorioProcedimentos.atualizar(procedimentoId, { ativo: false })
}

// Reativa um serviço arquivado.
export async function restaurarProcedimento(
  usuario: Usuario,
  procedimentoId: string,
): Promise<Procedimento> {
  validarGestor(usuario)
  return repositorioProcedimentos.atualizar(procedimentoId, { ativo: true })
}
