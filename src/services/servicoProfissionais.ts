/*
  servicoProfissionais.ts
  Aplica regras de cadastro e ativação de profissionais.
*/
import type { Profissional, Usuario } from '../models/Usuario.ts'
import { repositorioUsuarios } from '../repositories/local-storage/repositorios.ts'

// Confirma que somente a administração executa esta operação.
function validarAdministrador(usuario: Usuario): void {
  if (usuario.perfil !== 'ADMINISTRADOR') {
    throw new Error('Somente a administração pode gerenciar profissionais.')
  }
}

// Converte um usuário validado para o modelo de profissional.
function comoProfissional(usuario: Usuario): Profissional {
  if (usuario.perfil !== 'PROFISSIONAL') {
    throw new Error('O cadastro informado não é de um profissional.')
  }
  return {
    ...usuario,
    perfil: 'PROFISSIONAL',
    especialidade: usuario.especialidade ?? '',
  }
}

// Lista profissionais para a administração.
export async function listarProfissionaisGestao(usuario: Usuario): Promise<Profissional[]> {
  validarAdministrador(usuario)
  const usuarios = await repositorioUsuarios.listar()
  return usuarios
    .filter((item) => item.perfil === 'PROFISSIONAL')
    .map(comoProfissional)
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
}

// Valida e salva o cadastro do profissional.
export async function salvarProfissional(
  administrador: Usuario,
  dados: {
    id?: string
    nome: string
    email: string
    telefone: string
    especialidade: string
  },
): Promise<Profissional> {
  validarAdministrador(administrador)
  const nome = dados.nome.trim()
  const email = dados.email.trim().toLocaleLowerCase('pt-BR')
  const telefone = dados.telefone.trim()
  const especialidade = dados.especialidade.trim()

  if (!nome || !email || !especialidade) {
    throw new Error('Preencha nome, e-mail e especialidade.')
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Informe um e-mail válido.')
  }

  const usuarios = await repositorioUsuarios.listar()
  if (usuarios.some((item) =>
    item.id !== dados.id && item.email.toLocaleLowerCase('pt-BR') === email
  )) {
    throw new Error('Já existe uma conta com este e-mail.')
  }

  if (dados.id) {
    const atual = await repositorioUsuarios.buscarPorId(dados.id)
    if (!atual || atual.perfil !== 'PROFISSIONAL') {
      throw new Error('O profissional selecionado não foi encontrado.')
    }
    return comoProfissional(await repositorioUsuarios.atualizar(dados.id, {
      nome,
      email,
      telefone,
      especialidade,
    }))
  }

  return comoProfissional(await repositorioUsuarios.criar({
    nome,
    email,
    telefone,
    especialidade,
    perfil: 'PROFISSIONAL',
    ativo: true,
  }))
}

// Ativa ou inativa sem excluir os dados do profissional.
export async function alterarStatusProfissional(
  administrador: Usuario,
  profissionalId: string,
  ativo: boolean,
): Promise<Profissional> {
  validarAdministrador(administrador)
  const profissional = await repositorioUsuarios.buscarPorId(profissionalId)
  if (!profissional || profissional.perfil !== 'PROFISSIONAL') {
    throw new Error('O profissional selecionado não foi encontrado.')
  }
  return comoProfissional(
    await repositorioUsuarios.atualizar(profissionalId, { ativo }),
  )
}
