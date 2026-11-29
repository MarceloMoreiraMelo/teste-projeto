import { useNavigate } from 'react-router-dom'
import { useAutenticacao } from '../../hooks/useAutenticacao.ts'
import { Botao, Cartao, TituloSecao } from '../../components/common/index.ts'
import { REGRAS_NEGOCIO } from '../../config/regrasNegocio.ts'
import estilos from './PaginaInicioPerfil.module.css'

const conteudoPorPerfil = {
  CLIENTE: {
    titulo: 'Área do cliente',
    descricao: 'Acesse seus agendamentos, histórico, perfil e anamnese.',
    itens: ['Agendamento e disponibilidade', 'Meus agendamentos e histórico', 'Perfil e anamnese'],
  },
  PROFISSIONAL: {
    titulo: 'Área do profissional',
    descricao: 'Consulte a agenda e acompanhe os horários de atendimento.',
    itens: ['Agenda diária e semanal', 'Atendimentos e clientes autorizados', 'Bloqueio e liberação de horários'],
  },
  ADMINISTRADOR: {
    titulo: 'Área administrativa',
    descricao: 'Gerencie os principais cadastros da clínica.',
    itens: ['Agendamentos', 'Procedimentos', 'Profissionais'],
  },
}

export function PaginaInicioPerfil() {
  const navegar = useNavigate()
  const { usuario, sair } = useAutenticacao()

  if (!usuario) {
    return null
  }

  const conteudo = conteudoPorPerfil[usuario.perfil]

  async function encerrarSessao() {
    await sair()
    navegar('/entrar', { replace: true })
  }

  return (
    <main className={estilos.pagina}>
      <header className={estilos.cabecalho}>
        <TituloSecao
          titulo={`Olá, ${usuario.nome}`}
          descricao={`${conteudo.titulo} · ${usuario.email}`}
          nivel="pagina"
        />
        <div className={estilos.acoes}>
          <Botao variante="secundario" onClick={() => navegar('/')}>
            Início
          </Botao>
          <Botao onClick={() => void encerrarSessao()}>Sair</Botao>
        </div>
      </header>

      <Cartao titulo={conteudo.titulo} destaque>
        <p>{conteudo.descricao}</p>
        <ul className={estilos.lista}>
          {conteudo.itens.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <nav className={estilos.atalhos} aria-label="Atalhos da área">
          {usuario.perfil === 'CLIENTE' ? (
            <>
              <Botao onClick={() => navegar('/cliente/agendar')}>Agendar procedimento</Botao>
              <Botao variante="secundario" onClick={() => navegar('/cliente/agendamentos')}>Meus agendamentos</Botao>
              <Botao variante="secundario" onClick={() => navegar('/cliente/anamnese')}>Anamnese</Botao>
              <Botao variante="secundario" onClick={() => navegar('/cliente/perfil')}>Meu perfil</Botao>
            </>
          ) : (
            <Botao onClick={() => navegar(`/${usuario.perfil === 'PROFISSIONAL' ? 'profissional' : 'administrador'}/procedimentos`)}>
              Gerenciar procedimentos
            </Botao>
          )}
        </nav>
        <p className={estilos.aviso}>
          Cancelamentos devem ser solicitados com pelo menos {REGRAS_NEGOCIO.antecedenciaCancelamentoHoras} horas de antecedência.
        </p>
      </Cartao>
    </main>
  )
}
