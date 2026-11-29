/*
  PaginaEntrar.tsx
  Apresenta o acesso demonstrativo e o cadastro de clientes.
*/
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { SENHA_DEMONSTRACAO } from '../../config/autenticacaoDemo.ts'
import { REGRAS_NEGOCIO } from '../../config/regrasNegocio.ts'
import { useAutenticacao } from '../../hooks/useAutenticacao.ts'
import { Aviso, Botao, CampoTexto, Cartao, TituloSecao } from '../../components/common/index.ts'
import { rotaDoPerfil } from '../../utils/rotasPerfil.ts'
import estilos from './PaginaEntrar.module.css'

const contasDemo = [
  { perfil: 'Cliente', email: 'ana@clinicaelegance.test' },
  { perfil: 'Profissional', email: 'helena@clinicaelegance.test' },
  { perfil: 'Administrador', email: 'admin@clinicaelegance.test' },
]

// Transforma uma falha em mensagem simples para exibição.
function mensagemDoErro(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Não foi possível iniciar a sessão demonstrativa.'
}

// Controla o acesso demonstrativo e o cadastro de clientes.
export function PaginaEntrar() {
  const navegar = useNavigate()
  const { usuario, carregando, erroInicializacao, entrar, registrarCliente, restaurarDemo } = useAutenticacao()
  const [email, definirEmail] = useState('')
  const [senha, definirSenha] = useState('')
  const [nome, definirNome] = useState('')
  const [telefone, definirTelefone] = useState('')
  const [modoCadastro, definirModoCadastro] = useState(false)
  const [erro, definirErro] = useState<string | null>(null)
  const [mensagem, definirMensagem] = useState<string | null>(null)
  const [processando, definirProcessando] = useState(false)

  useEffect(() => {
    if (usuario) {
      navegar(rotaDoPerfil(usuario.perfil), { replace: true })
    }
  }, [usuario, navegar])

  // Valida os campos e tenta iniciar uma sessão demonstrativa.
  async function enviarFormulario(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    definirErro(null)
    definirMensagem(null)
    definirProcessando(true)

    try {
      if (modoCadastro) {
        await registrarCliente({ nome, email, telefone })
        navegar('/cliente', { replace: true })
        return
      }

      const usuarioAutenticado = await entrar(email, senha)
      navegar(rotaDoPerfil(usuarioAutenticado.perfil), { replace: true })
    } catch (falha: unknown) {
      definirErro(mensagemDoErro(falha))
    } finally {
      definirProcessando(false)
    }
  }

  // Preenche o formulário com uma conta fictícia para facilitar o teste.
  function selecionarConta(emailDaConta: string) {
    definirEmail(emailDaConta)
    definirSenha(SENHA_DEMONSTRACAO)
    definirErro(null)
  }

  // Recarrega os dados fictícios originais para reiniciar a demonstração.
  async function restaurar() {
    definirErro(null)
    definirMensagem(null)
    definirProcessando(true)

    try {
      await restaurarDemo()
      definirMensagem('Os dados fictícios de demonstração foram restaurados.')
    } catch (falha: unknown) {
      definirErro(mensagemDoErro(falha))
    } finally {
      definirProcessando(false)
    }
  }

  return (
    <main className={estilos.pagina}>
      <section className={estilos.painelMarca}>
        <p className={estilos.marca}>Clínica Elegance</p>
        <h1 className={estilos.tituloPainel}>Cuidado, organização e confiança.</h1>
        <p className={estilos.textoPainel}>
          Entre em uma conta fictícia para conhecer a navegação de cada perfil.
          Esta versão é apenas demonstrativa e não usa dados reais.
        </p>
      </section>

      <section className={estilos.areaFormulario}>
        <Cartao>
          <TituloSecao
            titulo="Acessar demonstração"
            descricao="Use uma das contas de exemplo ou preencha os campos."
            nivel="secao"
          />

          {erroInicializacao ? <Aviso texto={erroInicializacao} tom="erro" /> : null}
          {erro ? <Aviso texto={erro} tom="erro" /> : null}
          {mensagem ? <Aviso texto={mensagem} tom="sucesso" /> : null}

          <form className={estilos.formulario} onSubmit={enviarFormulario}>
            {modoCadastro ? (
              <>
                <CampoTexto
                  id="nome"
                  rotulo="Nome completo"
                  autoComplete="name"
                  required
                  value={nome}
                  onChange={(evento) => definirNome(evento.target.value)}
                />
                <CampoTexto
                  id="telefone"
                  rotulo="Telefone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={telefone}
                  onChange={(evento) => definirTelefone(evento.target.value)}
                />
              </>
            ) : null}
            <CampoTexto
              id="email"
              rotulo="E-mail"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(evento) => definirEmail(evento.target.value)}
            />
            {!modoCadastro ? (
              <>
                <CampoTexto
                  id="senha"
                  rotulo="Senha demonstrativa"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={senha}
                  onChange={(evento) => definirSenha(evento.target.value)}
                />
                <p className={estilos.textoAjuda}>
                  Senha de demonstração: <strong>{SENHA_DEMONSTRACAO}</strong>
                </p>
              </>
            ) : (
              <p className={estilos.textoAjuda}>
                O cadastro é fictício e não solicita nem armazena senha.
              </p>
            )}
            <Botao type="submit" larguraTotal disabled={carregando || processando || Boolean(erroInicializacao)}>
              {processando ? 'Aguarde...' : modoCadastro ? 'Criar conta' : 'Entrar'}
            </Botao>
          </form>

          <div className={estilos.acoesSecundarias}>
            <Botao
              variante="secundario"
              larguraTotal
              onClick={() => {
                definirModoCadastro(!modoCadastro)
                definirErro(null)
                definirMensagem(null)
              }}
            >
              {modoCadastro ? 'Já tenho uma conta' : 'Criar conta de cliente'}
            </Botao>
          </div>

          {!modoCadastro ? <div className={estilos.contas} aria-label="Contas fictícias">
            {contasDemo.map((conta) => (
              <div className={estilos.conta} key={conta.email}>
                <p>
                  {conta.perfil}: {conta.email}
                </p>
                <Botao
                  variante="secundario"
                  tamanho="pequeno"
                  onClick={() => selecionarConta(conta.email)}
                  disabled={processando}
                >
                  Usar esta conta
                </Botao>
              </div>
            ))}
          </div> : null}

          <div className={estilos.acoesSecundarias}>
            <p className={estilos.textoAjuda}>
              Cancelamentos: antecedência mínima de {REGRAS_NEGOCIO.antecedenciaCancelamentoHoras} horas.
            </p>
            <Botao variante="secundario" larguraTotal onClick={() => void restaurar()} disabled={processando}>
              Restaurar dados de demonstração
            </Botao>
            <Botao variante="secundario" larguraTotal onClick={() => navegar('/')}>
              Voltar ao início
            </Botao>
          </div>
        </Cartao>
      </section>
    </main>
  )
}
