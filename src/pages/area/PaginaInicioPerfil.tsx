/*
  PaginaInicioPerfil.tsx
  Apresenta atalhos diferentes conforme o perfil conectado.
*/
import { Navigate, useNavigate } from 'react-router-dom'
import { useAutenticacao } from '../../hooks/useAutenticacao.ts'
import { Botao, Cartao, TituloSecao } from '../../components/common/index.ts'
import { REGRAS_NEGOCIO } from '../../config/regrasNegocio.ts'
import estilos from './PaginaInicioPerfil.module.css'

const conteudoPorPerfil = {
  PROFISSIONAL: {
    titulo: 'Área do profissional',
    descricao: 'Consulte a agenda e acompanhe os horários de atendimento.',
    itens: ['Agenda diária e semanal', 'Atendimentos e clientes vinculados', 'Bloqueio e liberação de horários'],
    atalhos: [
      { texto: 'Minha agenda', destino: '/profissional/agenda' },
      { texto: 'Clientes vinculados', destino: '/profissional/clientes' },
      { texto: 'Gerenciar procedimentos', destino: '/profissional/procedimentos' },
    ],
  },
  ADMINISTRADOR: {
    titulo: 'Área administrativa',
    descricao: 'Gerencie os principais cadastros da clínica.',
    itens: ['Agendamentos', 'Procedimentos', 'Profissionais'],
    atalhos: [
      { texto: 'Agenda da clínica', destino: '/administrador/agenda' },
      { texto: 'Agendamentos', destino: '/administrador/agendamentos' },
      { texto: 'Gerenciar procedimentos', destino: '/administrador/procedimentos' },
      { texto: 'Gerenciar profissionais', destino: '/administrador/profissionais' },
    ],
  },
}

// Mostra os atalhos adequados ao perfil conectado.
export function PaginaInicioPerfil() {
  const navegar = useNavigate()
  const { usuario, sair } = useAutenticacao()

  if (!usuario) {
    return null
  }

  if (usuario.perfil === 'CLIENTE') {
    return <Navigate to="/cliente" replace />
  }

  const conteudo = conteudoPorPerfil[usuario.perfil]

  // Encerra a sessão e retorna à página de acesso.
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
          {conteudo.atalhos.map((atalho) => (
            <Botao key={atalho.destino} onClick={() => navegar(atalho.destino)}>
              {atalho.texto}
            </Botao>
          ))}
        </nav>
        <p className={estilos.aviso}>
          Cancelamentos devem ser solicitados com pelo menos {REGRAS_NEGOCIO.antecedenciaCancelamentoHoras} horas de antecedência.
        </p>
      </Cartao>
    </main>
  )
}
