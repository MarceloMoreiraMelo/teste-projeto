import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Usuario } from '../models/Usuario.ts'
import { ContextoAutenticacao, type EstadoAutenticacao } from './ContextoAutenticacao.ts'
import {
  entrar as autenticarUsuario,
  atualizarPerfilCliente,
  registrarCliente as cadastrarCliente,
  sair as encerrarSessao,
  usuarioDaSessao,
} from '../services/servicoAutenticacao.ts'
import {
  inicializarDadosDemo,
  restaurarDadosDemo,
} from '../services/servicoDadosDemo.ts'

type PropriedadesProvedor = {
  children: ReactNode
}

function mensagemDoErro(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Ocorreu um erro inesperado ao acessar os dados.'
}

export function ProvedorAutenticacao({ children }: PropriedadesProvedor) {
  const [usuario, definirUsuario] = useState<Usuario | null>(null)
  const [carregando, definirCarregando] = useState(true)
  const [erroInicializacao, definirErroInicializacao] = useState<string | null>(null)

  useEffect(() => {
    let componenteAtivo = true

    async function iniciar() {
      try {
        await inicializarDadosDemo()
        const usuarioAtual = await usuarioDaSessao()

        if (componenteAtivo) {
          definirUsuario(usuarioAtual)
        }
      } catch (erro: unknown) {
        if (componenteAtivo) {
          definirErroInicializacao(mensagemDoErro(erro))
        }
      } finally {
        if (componenteAtivo) {
          definirCarregando(false)
        }
      }
    }

    void iniciar()

    return () => {
      componenteAtivo = false
    }
  }, [])

  const valor = useMemo<EstadoAutenticacao>(
    () => ({
      usuario,
      carregando,
      erroInicializacao,
      async entrar(email, senha) {
        const usuarioAutenticado = await autenticarUsuario(email, senha)
        definirUsuario(usuarioAutenticado)
        return usuarioAutenticado
      },
      async registrarCliente(dados) {
        const novoUsuario = await cadastrarCliente(dados)
        definirUsuario(novoUsuario)
        return novoUsuario
      },
      async atualizarPerfil(dados) {
        if (!usuario) {
          throw new Error('Entre na demonstração para atualizar o perfil.')
        }
        const usuarioAtualizado = await atualizarPerfilCliente(usuario, dados)
        definirUsuario(usuarioAtualizado)
        return usuarioAtualizado
      },
      async sair() {
        await encerrarSessao()
        definirUsuario(null)
      },
      async restaurarDemo() {
        await restaurarDadosDemo()
        definirUsuario(null)
        definirErroInicializacao(null)
      },
    }),
    [usuario, carregando, erroInicializacao],
  )

  return <ContextoAutenticacao.Provider value={valor}>{children}</ContextoAutenticacao.Provider>
}
