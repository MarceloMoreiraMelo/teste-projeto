/*
  PaginaInicioCliente.tsx
  Apresenta os serviços da clínica como vitrine.
*/
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Aviso, Botao, Carregando, EstadoVazio } from '../../components/common/index.ts'
import { useAutenticacao } from '../../hooks/useAutenticacao.ts'
import type { Procedimento } from '../../models/Procedimento.ts'
import { listarProcedimentos } from '../../services/servicoProcedimentos.ts'
import { formatarPreco } from '../../utils/moeda.ts'
import estilos from './PaginaInicioCliente.module.css'

// Escolhe uma mensagem simples quando uma operação falha.
function erroEmTexto(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Não foi possível carregar os serviços.'
}

// Carrega e apresenta os serviços disponíveis para o cliente.
export function PaginaInicioCliente() {
  const navegar = useNavigate()
  const { usuario, sair } = useAutenticacao()
  const [procedimentos, definirProcedimentos] = useState<Procedimento[]>([])
  const [carregando, definirCarregando] = useState(true)
  const [erro, definirErro] = useState<string | null>(null)

  useEffect(() => {
    let ativo = true

    // Busca os serviços ativos para montar a vitrine.
    async function carregarProcedimentos() {
      try {
        const lista = await listarProcedimentos()
        if (ativo) definirProcedimentos(lista.filter((item) => item.ativo))
      } catch (falha: unknown) {
        if (ativo) definirErro(erroEmTexto(falha))
      } finally {
        if (ativo) definirCarregando(false)
      }
    }

    void carregarProcedimentos()
    return () => { ativo = false }
  }, [])

  if (!usuario) {
    return null
  }

  // Encerra a sessão e retorna à página de acesso.
  async function encerrarSessao() {
    await sair()
    navegar('/entrar', { replace: true })
  }

  // Abre o agendamento com o serviço escolhido.
  function irParaAgendamento(procedimentoId: string) {
    navegar(`/cliente/agendar?procedimentoId=${encodeURIComponent(procedimentoId)}`)
  }

  return (
    <main className={estilos.pagina}>
      <header className={estilos.cabecalho}>
        <div>
          <p className={estilos.sobretitulo}>Clínica Elegance · Área do cliente</p>
          <h1>Olá, {usuario.nome}</h1>
          <p className={estilos.email}>{usuario.email}</p>
        </div>
        <nav className={estilos.acoesCabecalho} aria-label="Ações da conta">
          <Botao variante="secundario" onClick={() => navegar('/cliente/agendamentos')}>
            Meus agendamentos
          </Botao>
          <Botao variante="secundario" onClick={() => navegar('/cliente/anamnese')}>
            Anamnese
          </Botao>
          <Botao variante="secundario" onClick={() => navegar('/cliente/perfil')}>
            Meu perfil
          </Botao>
          <Botao variante="secundario" onClick={() => void encerrarSessao()}>
            Sair
          </Botao>
        </nav>
      </header>

      <section id="servicos" className={estilos.secaoServicos} aria-labelledby="titulo-servicos">
        <div className={estilos.cabecalhoSecao}>
          <div>
            <p className={estilos.sobretitulo}>Escolha seu cuidado</p>
            <h2 id="titulo-servicos">Serviços disponíveis</h2>
          </div>
          <p>Confira imagens, descrições e preços. Escolha um serviço para ver os horários disponíveis.</p>
        </div>

        {erro ? <Aviso texto={erro} tom="erro" /> : null}
        {carregando ? <Carregando texto="Carregando serviços..." /> : null}
        {!carregando && procedimentos.length === 0 ? (
          <EstadoVazio
            titulo="Nenhum serviço disponível no momento"
            descricao="A equipe da clínica ainda não cadastrou serviços ativos para agendamento."
          />
        ) : null}

        {!carregando && procedimentos.length > 0 ? (
          <div className={estilos.gradeServicos}>
            {procedimentos.map((procedimento) => (
              <article className={estilos.cartaoServico} key={procedimento.id}>
                {procedimento.imagem ? (
                  <img className={estilos.imagemServico} src={procedimento.imagem} alt="" />
                ) : (
                  <div className={estilos.imagemAusente} aria-hidden="true">Clínica Elegance</div>
                )}
                <div className={estilos.conteudoServico}>
                  <div className={estilos.tituloServico}>
                    <h3>{procedimento.nome}</h3>
                    <span>{procedimento.duracaoMinutos} min</span>
                  </div>
                  <p className={estilos.descricaoServico}>{procedimento.descricao}</p>
                  <div className={estilos.rodapeServico}>
                    <strong>{formatarPreco(procedimento.precoCentavos)}</strong>
                    <Botao onClick={() => irParaAgendamento(procedimento.id)}>
                      Escolher serviço
                    </Botao>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </section>
    </main>
  )
}
