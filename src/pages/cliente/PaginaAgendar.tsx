import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Aviso, Botao, CampoTexto, Carregando, Cartao, Selecao, TituloSecao } from '../../components/common/index.ts'
import type { Procedimento } from '../../models/Procedimento.ts'
import type { Profissional } from '../../models/Usuario.ts'
import { useAutenticacao } from '../../hooks/useAutenticacao.ts'
import {
  consultarHorariosDisponiveis,
  criarAgendamento,
  listarProfissionaisAtivos,
  type HorarioDisponivel,
} from '../../services/servicoAgendamentos.ts'
import { listarProcedimentos } from '../../services/servicoProcedimentos.ts'
import { formatarPreco } from '../../utils/moeda.ts'
import estilos from './PaginaAgendar.module.css'

function dataLocal(data: Date): string {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

function erroEmTexto(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Não foi possível carregar os horários.'
}

function formatarData(inicio: string): string {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date(inicio))
}

function formatarHora(inicio: string): string {
  return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(inicio))
}

export function PaginaAgendar() {
  const navegar = useNavigate()
  const { usuario } = useAutenticacao()
  const [procedimentos, definirProcedimentos] = useState<Procedimento[]>([])
  const [profissionais, definirProfissionais] = useState<Profissional[]>([])
  const [procedimentoId, definirProcedimentoId] = useState('')
  const [profissionalId, definirProfissionalId] = useState('')
  const [data, definirData] = useState(() => dataLocal(new Date(Date.now() + 86_400_000)))
  const [horarios, definirHorarios] = useState<HorarioDisponivel[]>([])
  const [horarioSelecionado, definirHorarioSelecionado] = useState('')
  const [carregando, definirCarregando] = useState(true)
  const [consultando, definirConsultando] = useState(true)
  const [processando, definirProcessando] = useState(false)
  const [erro, definirErro] = useState<string | null>(null)
  const [sucesso, definirSucesso] = useState<string | null>(null)
  const [limitesData] = useState(() => {
    const hoje = new Date()
    const maximo = new Date(hoje)
    maximo.setDate(maximo.getDate() + 60)
    return { minimo: dataLocal(hoje), maximo: dataLocal(maximo) }
  })

  useEffect(() => {
    let ativo = true

    async function carregarOpcoes() {
      try {
        const [listaProcedimentos, listaProfissionais] = await Promise.all([
          listarProcedimentos(),
          listarProfissionaisAtivos(),
        ])
        if (ativo) {
          definirProcedimentos(listaProcedimentos.filter((item) => item.ativo))
          definirProfissionais(listaProfissionais)
          definirProcedimentoId(listaProcedimentos.find((item) => item.ativo)?.id ?? '')
          definirProfissionalId(listaProfissionais[0]?.id ?? '')
          if (!listaProcedimentos.some((item) => item.ativo) || listaProfissionais.length === 0) {
            definirConsultando(false)
          }
        }
      } catch (falha: unknown) {
        if (ativo) definirErro(erroEmTexto(falha))
      } finally {
        if (ativo) definirCarregando(false)
      }
    }

    void carregarOpcoes()
    return () => { ativo = false }
  }, [])

  useEffect(() => {
    let ativo = true

    if (!data || !procedimentoId || !profissionalId) {
      return () => { ativo = false }
    }

    async function consultar() {
      try {
        const disponiveis = await consultarHorariosDisponiveis(data, procedimentoId, profissionalId)
        if (ativo) definirHorarios(disponiveis)
      } catch (falha: unknown) {
        if (ativo) definirErro(erroEmTexto(falha))
      } finally {
        if (ativo) definirConsultando(false)
      }
    }

    void Promise.resolve().then(consultar)
    return () => { ativo = false }
  }, [data, procedimentoId, profissionalId])

  async function confirmarAgendamento() {
    if (!usuario || !horarioSelecionado) {
      definirErro('Escolha um horário disponível para continuar.')
      return
    }

    definirProcessando(true)
    definirErro(null)
    definirSucesso(null)

    try {
      await criarAgendamento(usuario, procedimentoId, profissionalId, horarioSelecionado)
      definirSucesso('Agendamento confirmado. Você já pode consultá-lo em Meus agendamentos.')
      definirHorarioSelecionado('')
      const atualizados = await consultarHorariosDisponiveis(data, procedimentoId, profissionalId)
      definirHorarios(atualizados)
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    } finally {
      definirProcessando(false)
    }
  }

  const procedimentoSelecionado = procedimentos.find((item) => item.id === procedimentoId)
  const profissionalSelecionado = profissionais.find((item) => item.id === profissionalId)
  return (
    <main className={estilos.pagina}>
      <header className={estilos.cabecalho}>
        <TituloSecao
          titulo="Agendar procedimento"
          descricao="Escolha o procedimento, profissional, data e horário."
          nivel="pagina"
        />
        <Botao variante="secundario" onClick={() => navegar('/cliente')}>Voltar</Botao>
      </header>

      {carregando ? <Carregando texto="Carregando procedimentos..." /> : null}
      {erro ? <Aviso texto={erro} tom="erro" /> : null}
      {sucesso ? <Aviso texto={sucesso} tom="sucesso" /> : null}

      {!carregando ? (
        <div className={estilos.grade}>
          <Cartao titulo="1. Escolha do atendimento">
            {procedimentos.length === 0 ? (
              <Aviso texto="Não há procedimentos ativos para agendar." />
            ) : (
              <div className={estilos.formulario}>
                <fieldset className={estilos.escolhaProcedimento}>
                  <legend>Procedimento</legend>
                  <div className={estilos.cartoesProcedimento}>
                    {procedimentos.map((item) => (
                      <Botao
                        key={item.id}
                        variante={procedimentoId === item.id ? 'primario' : 'secundario'}
                        className={`${estilos.cartaoProcedimento} ${procedimentoId === item.id ? estilos.cartaoSelecionado : ''}`}
                        aria-pressed={procedimentoId === item.id}
                        onClick={() => {
                          definirProcedimentoId(item.id)
                          definirHorarioSelecionado('')
                          definirConsultando(true)
                        }}
                      >
                        {item.imagem ? (
                          <img className={estilos.imagemProcedimento} src={item.imagem} alt="" />
                        ) : (
                          <div className={estilos.imagemAusente} aria-hidden="true">Clínica Elegance</div>
                        )}
                        <span className={estilos.detalhesProcedimento}>
                          <strong>{item.nome}</strong>
                          <span>{item.descricao}</span>
                          <span>{item.duracaoMinutos} minutos</span>
                          <strong>{formatarPreco(item.precoCentavos)}</strong>
                        </span>
                      </Botao>
                    ))}
                  </div>
                </fieldset>
                <Selecao
                  id="profissional"
                  rotulo="Profissional"
                  value={profissionalId}
                  opcoes={profissionais.map((item) => ({
                    valor: item.id,
                    texto: `${item.nome} · ${item.especialidade ?? 'Profissional'}`,
                  }))}
                  onChange={(evento) => {
                    definirProfissionalId(evento.target.value)
                    definirHorarioSelecionado('')
                    definirConsultando(true)
                  }}
                />
                <CampoTexto
                  id="data"
                  rotulo="Data"
                  type="date"
                  required
                  min={limitesData.minimo}
                  max={limitesData.maximo}
                  value={data}
                  onChange={(evento) => {
                    definirData(evento.target.value)
                    definirHorarioSelecionado('')
                    definirConsultando(true)
                  }}
                />
                <p>Atendimento de segunda a sábado, das 9h às 18h.</p>
              </div>
            )}
          </Cartao>

          <Cartao titulo="2. Horários disponíveis">
            {consultando ? <Carregando texto="Consultando a agenda..." /> : null}
            {!consultando && horarios.length === 0 ? (
              <p>Nenhum horário disponível nesta data. Experimente outro dia.</p>
            ) : null}
            <div className={estilos.horarios}>
              {horarios.map((horario) => (
                <Botao
                  key={horario.inicio}
                  variante={horarioSelecionado === horario.inicio ? 'primario' : 'secundario'}
                  className={horarioSelecionado === horario.inicio ? estilos.horarioSelecionado : undefined}
                  aria-pressed={horarioSelecionado === horario.inicio}
                  onClick={() => definirHorarioSelecionado(horario.inicio)}
                >
                  {horario.rotulo}
                </Botao>
              ))}
            </div>
          </Cartao>

          <Cartao titulo="3. Revisão e confirmação">
            {procedimentoSelecionado && profissionalSelecionado && horarioSelecionado ? (
              <div className={estilos.resumo}>
                <p><strong>{procedimentoSelecionado.nome}</strong></p>
                <p>{formatarPreco(procedimentoSelecionado.precoCentavos)}</p>
                <p>{profissionalSelecionado.nome}</p>
                <p>
                  {formatarData(horarioSelecionado)}
                  {' às '}
                  {formatarHora(horarioSelecionado)}
                </p>
                <p>Duração: {procedimentoSelecionado.duracaoMinutos} minutos</p>
              </div>
            ) : (
              <p>Selecione um horário para revisar os detalhes.</p>
            )}
            <div className={estilos.acoes}>
              <Botao
                onClick={() => void confirmarAgendamento()}
                disabled={!horarioSelecionado || processando}
              >
                {processando ? 'Confirmando...' : 'Confirmar agendamento'}
              </Botao>
              <Botao variante="secundario" onClick={() => navegar('/cliente/agendamentos')}>
                Meus agendamentos
              </Botao>
            </div>
          </Cartao>
        </div>
      ) : null}
    </main>
  )
}
