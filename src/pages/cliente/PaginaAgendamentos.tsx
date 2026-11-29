/*
  PaginaAgendamentos.tsx
  Mostra os próximos atendimentos e o histórico do cliente.
*/
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Aviso, Botao, Carregando, Cartao, EstadoVazio, TituloSecao } from '../../components/common/index.ts'
import { useAutenticacao } from '../../hooks/useAutenticacao.ts'
import { REGRAS_NEGOCIO } from '../../config/regrasNegocio.ts'
import {
  cancelarAgendamento,
  listarAgendamentosComDetalhes,
  type AgendamentoComDetalhes,
} from '../../services/servicoAgendamentos.ts'
import { formatarPreco } from '../../utils/moeda.ts'
import estilos from './PaginaAgendamentos.module.css'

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

// Carrega os próximos atendimentos e o histórico do cliente.
export function PaginaAgendamentos() {
  const navegar = useNavigate()
  const { usuario } = useAutenticacao()
  const [agendamentos, definirAgendamentos] = useState<AgendamentoComDetalhes[]>([])
  const [carregando, definirCarregando] = useState(true)
  const [erro, definirErro] = useState<string | null>(null)
  const [mensagem, definirMensagem] = useState<string | null>(null)
  const [cancelando, definirCancelando] = useState<string | null>(null)
  const [agora] = useState(() => Date.now())

  const carregar = useCallback(async () => {
    if (!usuario) return
    definirErro(null)
    try {
      definirAgendamentos(await listarAgendamentosComDetalhes(usuario.id))
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    } finally {
      definirCarregando(false)
    }
  }, [usuario])

  useEffect(() => {
    void Promise.resolve().then(carregar)
  }, [carregar])

  // Pede confirmação e solicita o cancelamento do atendimento.
  async function cancelar(id: string) {
    if (!usuario || !window.confirm('Deseja cancelar este agendamento?')) return

    definirCancelando(id)
    definirErro(null)
    definirMensagem(null)
    try {
      await cancelarAgendamento(usuario.id, id)
      definirMensagem('Agendamento cancelado.')
      await carregar()
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    } finally {
      definirCancelando(null)
    }
  }

  const proximos = agendamentos.filter(
    (item) => item.status !== 'CANCELADO' && item.status !== 'CONCLUIDO' && Date.parse(item.inicio) >= agora,
  )
  const historico = agendamentos.filter((item) => !proximos.includes(item))

  // Monta as informações e ações de um atendimento.
  function cartaoAgendamento(agendamento: AgendamentoComDetalhes) {
    const podeCancelar =
      (agendamento.status === 'CONFIRMADO' || agendamento.status === 'AGUARDANDO_CONFIRMACAO') &&
      Date.parse(agendamento.inicio) - agora >= 24 * 60 * 60 * 1000

    return (
      <Cartao key={agendamento.id}>
        <h3>{agendamento.procedimentoNome}</h3>
        <div className={estilos.detalhes}>
          <p>{dataEHora(agendamento.inicio)}</p>
          <p>Profissional: {agendamento.profissionalNome}</p>
          {typeof agendamento.precoCentavos === 'number' ? (
            <p>Valor no agendamento: {formatarPreco(agendamento.precoCentavos)}</p>
          ) : null}
          <p>Status: {agendamento.status.replaceAll('_', ' ').toLocaleLowerCase('pt-BR')}</p>
        </div>
        {podeCancelar ? (
          <div className={estilos.acoes}>
            <Botao
              variante="secundario"
              onClick={() => void cancelar(agendamento.id)}
              disabled={cancelando === agendamento.id}
            >
              {cancelando === agendamento.id ? 'Cancelando...' : 'Cancelar agendamento'}
            </Botao>
          </div>
        ) : agendamento.status === 'CONFIRMADO' || agendamento.status === 'AGUARDANDO_CONFIRMACAO' ? (
          <p>
            O cancelamento exige antecedência mínima de {REGRAS_NEGOCIO.antecedenciaCancelamentoHoras} horas.
          </p>
        ) : null}
      </Cartao>
    )
  }

  return (
    <main className={estilos.pagina}>
      <header className={estilos.cabecalho}>
        <TituloSecao
          titulo="Meus agendamentos"
          descricao="Acompanhe próximos atendimentos e consulte o histórico."
          nivel="pagina"
        />
        <div>
          <Botao variante="secundario" onClick={() => navegar('/cliente')}>Voltar</Botao>
          {' '}
          <Botao onClick={() => navegar('/cliente/agendar')}>Agendar procedimento</Botao>
        </div>
      </header>

      {erro ? <Aviso texto={erro} tom="erro" /> : null}
      {mensagem ? <Aviso texto={mensagem} tom="sucesso" /> : null}
      {carregando ? <Carregando texto="Consultando seus agendamentos..." /> : null}

      {!carregando ? (
        <div className={estilos.lista}>
          <section aria-label="Próximos atendimentos">
            <h2>Próximos</h2>
            {proximos.length ? (
              <div className={estilos.lista}>{proximos.map(cartaoAgendamento)}</div>
            ) : (
              <EstadoVazio
                titulo="Nenhum atendimento futuro"
                descricao="Quando você agendar um procedimento, ele aparecerá aqui."
              >
                <Botao onClick={() => navegar('/cliente/agendar')}>Encontrar horário</Botao>
              </EstadoVazio>
            )}
          </section>

          <section aria-label="Histórico de atendimentos">
            <h2>Histórico</h2>
            {historico.length ? (
              <div className={estilos.lista}>{historico.map(cartaoAgendamento)}</div>
            ) : (
              <EstadoVazio titulo="Histórico vazio" descricao="Atendimentos anteriores e cancelados aparecerão aqui." />
            )}
          </section>
        </div>
      ) : null}
    </main>
  )
}
