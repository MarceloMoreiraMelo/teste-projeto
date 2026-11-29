/*
  PaginaAgendamentosClinica.tsx
  Lista atendimentos da clínica e permite cancelamento administrativo.
*/
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Aviso, Botao, Carregando, Cartao, EstadoVazio, TituloSecao } from '../../components/common/index.ts'
import { useAutenticacao } from '../../hooks/useAutenticacao.ts'
import type { StatusAgendamento } from '../../types/StatusAgendamento.ts'
import {
  cancelarAgendamentoPelaAdministracao,
  listarAgendamentosDaClinica,
  type AgendamentoDaClinica,
} from '../../services/servicoGestaoAgendamentos.ts'
import { formatarPreco } from '../../utils/moeda.ts'
import estilos from './PaginaAgendamentosClinica.module.css'

// Escolhe uma mensagem simples quando uma operação falha.
function erroEmTexto(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Não foi possível consultar os agendamentos.'
}

// Formata data e horário em português no padrão de 24 horas.
function dataEHora(inicio: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'full',
    timeStyle: 'short',
    hourCycle: 'h23',
  }).format(new Date(inicio))
}

// Converte o estado interno do atendimento em texto legível.
function nomeStatus(status: StatusAgendamento): string {
  return status.replaceAll('_', ' ').toLocaleLowerCase('pt-BR')
}

// Carrega e gerencia os atendimentos de todos os profissionais.
export function PaginaAgendamentosClinica() {
  const navegar = useNavigate()
  const { usuario } = useAutenticacao()
  const [agendamentos, definirAgendamentos] = useState<AgendamentoDaClinica[]>([])
  const [carregando, definirCarregando] = useState(true)
  const [cancelando, definirCancelando] = useState<string | null>(null)
  const [erro, definirErro] = useState<string | null>(null)
  const [mensagem, definirMensagem] = useState<string | null>(null)
  const [agora] = useState(() => Date.now())

  const carregar = useCallback(async () => {
    if (!usuario) return
    definirErro(null)
    try {
      definirAgendamentos(await listarAgendamentosDaClinica(usuario))
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    } finally {
      definirCarregando(false)
    }
  }, [usuario])

  useEffect(() => {
    void Promise.resolve().then(carregar)
  }, [carregar])

  // Pede confirmação e cancela o atendimento pela administração.
  async function cancelar(agendamento: AgendamentoDaClinica) {
    if (!usuario || !window.confirm(`Deseja cancelar o atendimento de ${agendamento.clienteNome}?`)) return
    definirErro(null)
    definirMensagem(null)
    definirCancelando(agendamento.id)
    try {
      await cancelarAgendamentoPelaAdministracao(usuario, agendamento.id)
      definirMensagem('Agendamento cancelado. O histórico foi preservado.')
      await carregar()
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    } finally {
      definirCancelando(null)
    }
  }

  return (
    <main className={estilos.pagina}>
      <header className={estilos.cabecalho}>
        <TituloSecao
          titulo="Agendamentos da clínica"
          descricao="Consulte os atendimentos de todos os profissionais e gerencie cancelamentos."
          nivel="pagina"
        />
        <Botao variante="secundario" onClick={() => navegar('/administrador')}>Voltar</Botao>
      </header>
      {erro ? <Aviso texto={erro} tom="erro" /> : null}
      {mensagem ? <Aviso texto={mensagem} tom="sucesso" /> : null}
      {carregando ? <Carregando texto="Carregando agendamentos..." /> : null}
      {!carregando ? (
        <Cartao titulo="Atendimentos e histórico">
          {agendamentos.length ? (
            <div className={estilos.lista}>
              {agendamentos.map((item) => {
                const podeCancelar =
                  (item.status === 'CONFIRMADO' || item.status === 'AGUARDANDO_CONFIRMACAO') &&
                  Date.parse(item.inicio) > agora
                return (
                  <article className={estilos.linha} key={item.id}>
                    <div className={estilos.detalhes}>
                      <strong>{item.procedimentoNome}</strong>
                      <span>{dataEHora(item.inicio)}</span>
                      <span>Cliente: {item.clienteNome}</span>
                      <span>Profissional: {item.profissionalNome}</span>
                      <span>Status: {nomeStatus(item.status)}</span>
                      {typeof item.precoCentavos === 'number' ? (
                        <span>Valor registrado: {formatarPreco(item.precoCentavos)}</span>
                      ) : null}
                    </div>
                    {podeCancelar ? (
                      <Botao
                        variante="secundario"
                        tamanho="pequeno"
                        disabled={cancelando === item.id}
                        onClick={() => void cancelar(item)}
                      >
                        {cancelando === item.id ? 'Cancelando...' : 'Cancelar atendimento'}
                      </Botao>
                    ) : null}
                  </article>
                )
              })}
            </div>
          ) : (
            <EstadoVazio
              titulo="Nenhum agendamento encontrado"
              descricao="Os atendimentos cadastrados aparecerão aqui."
            />
          )}
          <p className={estilos.nota}>
            Cancelamentos administrativos também respeitam a antecedência mínima de 24 horas.
          </p>
        </Cartao>
      ) : null}
    </main>
  )
}
