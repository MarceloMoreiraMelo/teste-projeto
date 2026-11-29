/*
  servicoAutenticacao.ts
  Aplica regras de login, cadastro, sessão e perfil.
*/
import { SENHA_DEMONSTRACAO } from '../config/autenticacaoDemo.ts'
import type { Sessao } from '../models/Sessao.ts'
import type { Usuario } from '../models/Usuario.ts'
import {
  repositorioSessoes,
  repositorioUsuarios,
} from '../repositories/local-storage/repositorios.ts'

export class ErroAutenticacao extends Error {
  constructor(mensagem: string) {
    super(mensagem)
    this.name = 'ErroAutenticacao'
  }
}

// Valida uma conta fictícia e inicia sua sessão.
export async function entrar(email: string, senha: string): Promise<Usuario> {
  const emailNormalizado = email.trim().toLocaleLowerCase('pt-BR')
  const usuarios = await repositorioUsuarios.listar()
  const usuario = usuarios.find((item) => item.email.toLocaleLowerCase('pt-BR') === emailNormalizado)

  if (!usuario || !usuario.ativo || senha !== SENHA_DEMONSTRACAO) {
    throw new ErroAutenticacao('E-mail ou senha inválidos. Use uma conta demonstrativa.')
  }

  const sessoes = await repositorioSessoes.listar()
  await Promise.all(sessoes.map((sessao) => repositorioSessoes.excluir(sessao.id)))
  await repositorioSessoes.criar({ usuarioId: usuario.id })

  return usuario
}

// Valida e cria uma conta de cliente demonstrativa.
export async function registrarCliente(dados: {
  nome: string
  email: string
  telefone: string
}): Promise<Usuario> {
  const nome = dados.nome.trim()
  const email = dados.email.trim().toLocaleLowerCase('pt-BR')
  const telefone = dados.telefone.trim()

  if (!nome || !email || !telefone) {
    throw new ErroAutenticacao('Preencha nome, e-mail e telefone para continuar.')
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ErroAutenticacao('Informe um e-mail válido.')
  }

  const usuarios = await repositorioUsuarios.listar()
  if (usuarios.some((item) => item.email.toLocaleLowerCase('pt-BR') === email)) {
    throw new ErroAutenticacao('Já existe uma conta demonstrativa com este e-mail.')
  }

  const usuario = await repositorioUsuarios.criar({
    nome,
    email,
    telefone,
    perfil: 'CLIENTE',
    ativo: true,
  })
  await repositorioSessoes.criar({ usuarioId: usuario.id })

  return usuario
}

// Recupera o usuário ligado à sessão salva.
export async function usuarioDaSessao(): Promise<Usuario | null> {
  const sessoes = await repositorioSessoes.listar()
  const sessao = sessoes[0]

  if (!sessao) {
    return null
  }

  const usuario = await repositorioUsuarios.buscarPorId(sessao.usuarioId)

  if (!usuario || !usuario.ativo) {
    throw new ErroAutenticacao('A sessão demonstrativa não corresponde a um usuário ativo.')
  }

  return usuario
}

// Encerra a sessão demonstrativa.
export async function sair(): Promise<void> {
  const sessoes: Sessao[] = await repositorioSessoes.listar()
  await Promise.all(sessoes.map((sessao) => repositorioSessoes.excluir(sessao.id)))
}

// Valida e atualiza nome e telefone do cliente.
export async function atualizarPerfilCliente(
  usuario: Usuario,
  dados: { nome: string; telefone: string },
): Promise<Usuario> {
  if (usuario.perfil !== 'CLIENTE') {
    throw new ErroAutenticacao('Somente clientes podem atualizar este perfil.')
  }

  const nome = dados.nome.trim()
  const telefone = dados.telefone.trim()
  if (!nome || !telefone) {
    throw new ErroAutenticacao('Informe nome e telefone.')
  }

  return repositorioUsuarios.atualizar(usuario.id, { nome, telefone })
}
