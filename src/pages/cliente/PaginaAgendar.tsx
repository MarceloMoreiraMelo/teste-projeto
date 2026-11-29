/*
  PaginaAgendar.tsx
  Conduz a escolha de serviço, profissional, horário e confirmação.
*/
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Aviso, Botao, CampoData, Carregando, Cartao, Selecao, TituloSecao } from '../../components/common/index.ts'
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
import { converterDataBrasileiraParaISO, formatarDataBrasileira } from '../../utils/data.ts'
import { formatarPreco } from '../../utils/moeda.ts'
import estilos from './PaginaAgendar.module.css'

// Converte uma data para ano-mês-dia no horário local.
function dataLocal(data: Date): string {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

// Escolhe uma mensagem simples quando uma operação falha.
function erroEmTexto(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Não foi possível carregar os horários.'
}

// Apresenta a data do atendimento em dia, mês e ano.
function formatarData(inicio: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(inicio))
}

// Exibe o horário com relógio de 24 horas.
function formatarHora(inicio: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(inicio))
}

// Coordena a seleção de serviço, profissional, horário e confirmação.
export function PaginaAgendar() {
  const navegar = useNavigate()
  const [parametros] = useSearchParams()
  const procedimentoSolicitadoId = parametros.get('procedimentoId') ?? ''
  const { usuario } = useAutenticacao()
  const [procedimentos, definirProcedimentos] = useState<Procedimento[]>([])
  const [profissionais, definirProfissionais] = useState<Profissional[]>([])
  const [procedimentoId, definirProcedimentoId] = useState('')
  const [profissionalId, definirProfissionalId] = useState('')
  const [data, definirData] = useState(() =>
    formatarDataBrasileira(dataLocal(new Date(Date.now() + 86_400_000))),
  )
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
  const dataISO = converterDataBrasileiraParaISO(data)
  const dataDentroDoLimite = dataISO !== null &&
    dataISO >= limitesData.minimo &&
    dataISO <= limitesData.maximo

  useEffect(() => {
    let ativo = true

    // Busca serviços e profissionais disponíveis para o formulário.
    async function carregarOpcoes() {
      try {
        const [listaProcedimentos, listaProfissionais] = await Promise.all([
          listarProcedimentos(),
          listarProfissionaisAtivos(),
        ])
        if (ativo) {
          const procedimentosAtivos = listaProcedimentos.filter((item) => item.ativo)
          definirProcedimentos(procedimentosAtivos)
          definirProfissionais(listaProfissionais)
          definirProcedimentoId(
            procedimentosAtivos.find((item) => item.id === procedimentoSolicitadoId)?.id ??
              procedimentosAtivos[0]?.id ??
              '',
          )
          definirProfissionalId(listaProfissionais[0]?.id ?? '')
          if (procedimentosAtivos.length === 0 || listaProfissionais.length === 0) {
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
  }, [procedimentoSolicitadoId])

  useEffect(() => {
    let ativo = true

    if (!dataISO || !dataDentroDoLimite || !procedimentoId || !profissionalId) {
      return () => { ativo = false }
    }
    const dataParaConsulta = dataISO

    // Consulta os horários livres para as escolhas atuais.
    async function consultar() {
      try {
        const disponiveis = await consultarHorariosDisponiveis(dataParaConsulta, procedimentoId, profissionalId)
        if (ativo) definirHorarios(disponiveis)
      } catch (falha: unknown) {
        if (ativo) definirErro(erroEmTexto(falha))
      } finally {
        if (ativo) definirConsultando(false)
      }
    }

    void Promise.resolve().then(consultar)
    return () => { ativo = false }
  }, [dataISO, dataDentroDoLimite, procedimentoId, profissionalId])

  // Valida as escolhas, salva o atendimento e atualiza os horários.
  async function confirmarAgendamento() {
    if (!usuario) {
      definirErro('Entre na sua conta para confirmar o agendamento.')
      return
    }

    if (!dataISO || !dataDentroDoLimite) {
      definirErro('Informe uma data válida no formato DD/MM/AAAA dentro do período disponível.')
      return
    }

    if (!horarioSelecionado) {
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
      const atualizados = await consultarHorariosDisponiveis(dataISO, procedimentoId, profissionalId)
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
                    texto: item.nome,
                  }))}
                  onChange={(evento) => {
                    definirProfissionalId(evento.target.value)
                    definirHorarioSelecionado('')
                    definirConsultando(true)
                  }}
                />
                {profissionalSelecionado?.especialidade ? (
                  <p className={estilos.especialidade}>
                    Especialidade: {profissionalSelecionado.especialidade}
                  </p>
                ) : null}
                <CampoData
                  id="data"
                  rotulo="Data"
                  required
                  min={limitesData.minimo}
                  max={limitesData.maximo}
                  dica={
                    dataISO && !dataDentroDoLimite
                      ? `Escolha uma data entre ${formatarDataBrasileira(limitesData.minimo)} e ${formatarDataBrasileira(limitesData.maximo)}.`
                      : 'Formato: DD/MM/AAAA · agendamentos disponíveis nos próximos 60 dias.'
                  }
                  value={data}
                  onChange={(valor) => {
                    definirData(valor)
                    definirHorarioSelecionado('')
                    definirHorarios([])
                    const dataConvertida = converterDataBrasileiraParaISO(valor)
                    definirConsultando(
                      Boolean(
                        dataConvertida &&
                        dataConvertida >= limitesData.minimo &&
                        dataConvertida <= limitesData.maximo
                      ),
                    )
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
