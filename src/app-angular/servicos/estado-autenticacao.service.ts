/*
  Mantém a sessão demonstrativa disponível para todas as telas Angular.
  As regras e a persistência continuam nos serviços e repositórios atuais.
*/
import { Injectable, signal } from '@angular/core'
import type { Usuario } from '../../models/Usuario.ts'
import {
  atualizarPerfilCliente,
  entrar,
  registrarCliente,
  sair,
  usuarioDaSessao,
} from '../../services/servicoAutenticacao.ts'
import {
  inicializarDadosDemo,
  restaurarDadosDemo,
} from '../../services/servicoDadosDemo.ts'

@Injectable({ providedIn: 'root' })
export class EstadoAutenticacaoService {
  readonly usuario = signal<Usuario | null>(null)
  readonly carregando = signal(true)
  readonly erroInicializacao = signal<string | null>(null)

  // Inicializa os dados fictícios e recupera a sessão salva.
  async inicializar(): Promise<void> {
    try {
      await inicializarDadosDemo()
      this.usuario.set(await usuarioDaSessao())
    } catch (erro: unknown) {
      this.erroInicializacao.set(this.mensagemDoErro(erro))
    } finally {
      this.carregando.set(false)
    }
  }

  // Valida o acesso usando a regra já existente no domínio.
  async entrar(email: string, senha: string): Promise<Usuario> {
    const usuario = await entrar(email, senha)
    this.usuario.set(usuario)
    return usuario
  }

  // Cria uma conta fictícia e mantém o cliente conectado.
  async registrarCliente(dados: {
    nome: string
    email: string
    telefone: string
  }): Promise<Usuario> {
    const usuario = await registrarCliente(dados)
    this.usuario.set(usuario)
    return usuario
  }

  // Atualiza os dados do cliente sem acessar o armazenamento diretamente.
  async atualizarPerfil(dados: { nome: string; telefone: string }): Promise<Usuario> {
    const usuarioAtual = this.usuario()
    if (!usuarioAtual) {
      throw new Error('Entre na demonstração para atualizar o perfil.')
    }

    const usuario = await atualizarPerfilCliente(usuarioAtual, dados)
    this.usuario.set(usuario)
    return usuario
  }

  // Encerra a sessão local.
  async sair(): Promise<void> {
    await sair()
    this.usuario.set(null)
  }

  // Restaura os dados de exemplo e limpa a sessão atual.
  async restaurarDemo(): Promise<void> {
    await restaurarDadosDemo()
    this.usuario.set(null)
    this.erroInicializacao.set(null)
  }

  // Converte erros técnicos em mensagens que podem ser mostradas na tela.
  private mensagemDoErro(erro: unknown): string {
    return erro instanceof Error
      ? erro.message
      : 'Ocorreu um erro inesperado ao acessar os dados.'
  }
}
