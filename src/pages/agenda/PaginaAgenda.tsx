/*
  PaginaAgenda.tsx
  Consulta a agenda e permite gerenciar bloqueios e cancelamentos.
*/
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Aviso,
  Botao,
  CampoData,
  CampoTexto,
  Carregando,
  Cartao,
  EstadoVazio,
  Selecao,
  TituloSecao,
} from '../../components/common/index.ts'
import { useAutenticacao } from '../../hooks/useAutenticacao.ts'
import type { BloqueioHorario } from '../../models/BloqueioHorario.ts'
import type { Profissional } from '../../models/Usuario.ts'
import type { StatusAgendamento } from '../../types/StatusAgendamento.ts'
import {
  cancelarAgendamentoGerenciado,
  criarBloqueioAgenda,
  liberarBloqueioAgenda,
  listarAgendaProfissional,
  type AgendaProfissional,
} from '../../services/servicoAgenda.ts'
import { listarProfissionaisAtivos } from '../../services/servicoAgendamentos.ts'
import { converterDataBrasileiraParaISO, formatarDataBrasileira } from '../../utils/data.ts'
import estilos from './PaginaAgenda.module.css'

type ModoVisualizacao = 'dia' | 'semana'

// Converte uma data para ano-mês-dia no horário local.
function dataLocal(data: Date): string {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

// Escolhe o próximo dia permitido para um bloqueio.
function dataInicialBloqueio(): string {
  const data = new Date()
  data.setDate(data.getDate() + 1)
  while (data.getDay() === 0) data.setDate(data.getDate() + 1)
  return dataLocal(data)
}

// Converte uma data ISO para uma data local.
function dataDoCampo(valor: string): Date {
  const [ano, mes, dia] = valor.split('-').map(Number)
  return new Date(ano, mes - 1, dia)
}

// Calcula os dias exibidos na semana da agenda.
function dataDaSemana(data: Date): Date[] {
  const segunda = new Date(data.getFullYear(), data.getMonth(), data.getDate())
  const deslocamento = (segunda.getDay() + 6) % 7
  segunda.setDate(segunda.getDate() - deslocamento)
  if (data.getDay() === 0) segunda.setDate(segunda.getDate() + 7)
  return Array.from({ length: 6 }, (_, indice) => {
    const dia = new Date(segunda)
    dia.setDate(segunda.getDate() + indice)
    return dia
  })
}

// Apresenta uma data por extenso em português.
function formatarDataCompleta(data: string): string {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' }).format(dataDoCampo(data))
}

// Exibe o horário com relógio de 24 horas.
function formatarHora(data: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(data))
}

// Insere os dois-pontos enquanto a hora é digitada.
function mascararHorario(valor: string): string {
  const digitos = valor.replace(/\D/g, '').slice(0, 4)
  return digitos.length > 2
    ? `${digitos.slice(0, 2)}:${digitos.slice(2)}`
    : digitos
}

// Cria opções de horário em intervalos de meia hora.
function gerarHorarios(inicioMinutos: number, fimMinutos: number): string[] {
  const horarios: string[] = []
  for (let minutos = inicioMinutos; minutos <= fimMinutos; minutos += 30) {
    const hora = String(Math.floor(minutos / 60)).padStart(2, '0')
    const minuto = String(minutos % 60).padStart(2, '0')
    horarios.push(`${hora}:${minuto}`)
  }
  return horarios
}

// Escolhe uma mensagem simples quando uma operação falha.
function erroEmTexto(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Não foi possível carregar a agenda.'
}

// Carrega a agenda e coordena as ações de bloqueio e cancelamento.
export function PaginaAgenda() {
  const navegar = useNavigate()
  const { usuario } = useAutenticacao()
  const [profissionais, definirProfissionais] = useState<Profissional[]>([])
  const [profissionalId, definirProfissionalId] = useState('')
  const [hojeISO] = useState(() => dataLocal(new Date()))
  const [dataSelecionada, definirDataSelecionada] = useState(() =>
    formatarDataBrasileira(hojeISO),
  )
  const [dataBloqueio, definirDataBloqueio] = useState(() =>
    formatarDataBrasileira(dataInicialBloqueio()),
  )
  const [horaInicio, definirHoraInicio] = useState('09:00')
  const [horaFim, definirHoraFim] = useState('09:30')
  const horariosInicio = useMemo(() => gerarHorarios(9 * 60, 17 * 60 + 30), [])
  const horariosFim = useMemo(
    () => gerarHorarios(9 * 60 + 30, 18 * 60)
      .filter((horario) => horario > horaInicio),
    [horaInicio],
  )
  const [motivo, definirMotivo] = useState('')
  const [modo, definirModo] = useState<ModoVisualizacao>('dia')
  const [agenda, definirAgenda] = useState<AgendaProfissional | null>(null)
  const [carregando, definirCarregando] = useState(true)
  const [processando, definirProcessando] = useState(false)
  const [erro, definirErro] = useState<string | null>(null)
  const [mensagem, definirMensagem] = useState<string | null>(null)

  // Atualiza o início e ajusta o fim para permanecer depois dele.
  function selecionarHoraInicio(horario: string) {
    definirHoraInicio(horario)
    if (horaFim <= horario) {
      const proximoHorario = gerarHorarios(9 * 60 + 30, 18 * 60)
        .find((opcao) => opcao > horario)
      if (proximoHorario) definirHoraFim(proximoHorario)
    }
  }

  const dataSelecionadaISO = converterDataBrasileiraParaISO(dataSelecionada)
  const semanas = useMemo(
    () => dataDaSemana(dataDoCampo(dataSelecionadaISO ?? hojeISO)),
    [dataSelecionadaISO, hojeISO],
  )
  const diasVisiveis = useMemo(
    () => modo === 'dia'
      ? [dataDoCampo(dataSelecionadaISO ?? hojeISO)]
      : semanas,
    [dataSelecionadaISO, hojeISO, modo, semanas],
  )
  const intervalo = { inicio: dataLocal(semanas[0]), fim: dataLocal(semanas[5]) }

  const carregar = useCallback(async () => {
    if (!usuario) return
    definirErro(null)
    definirCarregando(true)

    try {
      const lista = await listarProfissionaisAtivos()
      let id = profissionalId
      if (usuario.perfil === 'ADMINISTRADOR') {
        definirProfissionais(lista)
        if (!id || !lista.some((item) => item.id === id)) {
          id = lista[0]?.id ?? ''
          definirProfissionalId(id)
        }
      } else {
        id = usuario.id
        definirProfissionais(lista.filter((item) => item.id === id))
        definirProfissionalId(id)
      }

      if (!id) {
        definirAgenda(null)
        return
      }

      if (!dataSelecionadaISO) {
        definirErro('Informe uma data válida no formato DD/MM/AAAA.')
        return
      }

      definirAgenda(await listarAgendaProfissional(usuario, id, intervalo.inicio, intervalo.fim))
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
      definirAgenda(null)
    } finally {
      definirCarregando(false)
    }
  }, [dataSelecionadaISO, intervalo.fim, intervalo.inicio, profissionalId, usuario])

  useEffect(() => {
    void Promise.resolve().then(carregar)
  }, [carregar])

  const agendamentosPorDia = useMemo(() => {
    const agendamentos = agenda?.agendamentos ?? []
    return diasVisiveis.map((dia) => {
      const inicioDia = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate()).getTime()
      const fimDia = inicioDia + 24 * 60 * 60 * 1000
      return {
        data: dia,
        agendamentos: agendamentos.filter((item) => {
          const instante = Date.parse(item.inicio)
          return instante >= inicioDia && instante < fimDia
        }),
        bloqueios: (agenda?.bloqueios ?? []).filter((item) => {
          const instante = Date.parse(item.inicio)
          return instante >= inicioDia && instante < fimDia
        }),
      }
    })
  }, [agenda, diasVisiveis])

  // Move a data de referência uma semana para frente ou para trás.
  function alterarSemana(direcao: number) {
    const novaData = dataDoCampo(dataSelecionadaISO ?? hojeISO)
    novaData.setDate(novaData.getDate() + direcao * 7)
    definirDataSelecionada(formatarDataBrasileira(dataLocal(novaData)))
  }

  // Valida os dados e solicita ao serviço a criação do bloqueio.
  async function enviarBloqueio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!usuario || !profissionalId) return
    definirErro(null)
    definirMensagem(null)
    definirProcessando(true)

    try {
      const dataBloqueioISO = converterDataBrasileiraParaISO(dataBloqueio)
      if (!dataBloqueioISO) {
        throw new Error('Informe uma data válida no formato DD/MM/AAAA.')
      }
      const formatoHoraValido = /^([01]\d|2[0-3]):[0-5]\d$/
      if (!formatoHoraValido.test(horaInicio) || !formatoHoraValido.test(horaFim)) {
        throw new Error('Informe os horários no formato de 24 horas, entre 00:00 e 23:59.')
      }
      const inicio = new Date(`${dataBloqueioISO}T${horaInicio}:00`)
      const fim = new Date(`${dataBloqueioISO}T${horaFim}:00`)
      await criarBloqueioAgenda(usuario, profissionalId, inicio.toISOString(), fim.toISOString(), motivo)
      definirMensagem('Horário bloqueado. Ele não aparecerá para novos agendamentos.')
      definirMotivo('')
      await carregar()
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    } finally {
      definirProcessando(false)
    }
  }

  // Pede confirmação e libera o período bloqueado.
  async function removerBloqueio(bloqueio: BloqueioHorario) {
    if (!usuario || !profissionalId || !window.confirm('Deseja liberar este horário?')) return
    definirErro(null)
    definirMensagem(null)
    try {
      await liberarBloqueioAgenda(usuario, profissionalId, bloqueio.id)
      definirMensagem('Horário liberado para novos agendamentos.')
      await carregar()
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    }
  }

  // Aplica a antecedência mínima ao cancelamento do cliente.
  async function cancelarAgendamento(agendamentoId: string) {
    if (!usuario || !profissionalId || !window.confirm('Deseja cancelar este atendimento?')) return
    definirErro(null)
    definirMensagem(null)
    try {
      await cancelarAgendamentoGerenciado(usuario, profissionalId, agendamentoId)
      definirMensagem('Atendimento cancelado.')
      await carregar()
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    }
  }

  // Retorna ao início da área profissional ou administrativa.
  function voltar() {
    navegar(usuario?.perfil === 'PROFISSIONAL' ? '/profissional' : '/administrador')
  }

  return (
    <main className={estilos.pagina}>
      <header className={estilos.cabecalho}>
        <TituloSecao
          titulo={usuario?.perfil === 'ADMINISTRADOR' ? 'Agenda da clínica' : 'Minha agenda'}
          descricao="Consulte atendimentos e gerencie os horários bloqueados."
          nivel="pagina"
        />
        <Botao variante="secundario" onClick={voltar}>Voltar</Botao>
      </header>

      {erro ? <Aviso texto={erro} tom="erro" /> : null}
      {mensagem ? <Aviso texto={mensagem} tom="sucesso" /> : null}

      {usuario?.perfil === 'ADMINISTRADOR' ? (
        <div className={estilos.selecionarProfissional}>
          <Selecao
            id="profissional-agenda"
            rotulo="Profissional"
            value={profissionalId}
            opcoes={profissionais.map((item) => ({ valor: item.id, texto: item.nome }))}
            onChange={(evento) => definirProfissionalId(evento.target.value)}
            disabled={profissionais.length === 0}
          />
        </div>
      ) : null}

      {carregando ? <Carregando texto="Carregando agenda..." /> : null}

      {!carregando && usuario?.perfil === 'ADMINISTRADOR' && profissionais.length === 0 ? (
        <EstadoVazio
          titulo="Nenhum profissional ativo"
          descricao="Cadastre ou ative um profissional para consultar a agenda da clínica."
        />
      ) : null}

      {!carregando && agenda ? (
        <>
          <section className={estilos.conteudoAgenda} aria-label="Consulta à agenda">
            <Cartao titulo={`Agenda de ${agenda.profissional.nome}`}>
              <div className={estilos.controlesAgenda}>
                <CampoData
                  id="data-agenda"
                  rotulo="Data de referência"
                  required
                  value={dataSelecionada}
                  onChange={definirDataSelecionada}
                />
                <div className={estilos.navegacaoSemana} aria-label="Navegar pelas semanas">
                  <Botao variante="secundario" tamanho="pequeno" onClick={() => alterarSemana(-1)}>
                    Semana anterior
                  </Botao>
                  <Botao
                    variante="secundario"
                    tamanho="pequeno"
                    onClick={() => definirDataSelecionada(formatarDataBrasileira(hojeISO))}
                  >
                    Hoje
                  </Botao>
                  <Botao variante="secundario" tamanho="pequeno" onClick={() => alterarSemana(1)}>
                    Próxima semana
                  </Botao>
                </div>
                <div className={estilos.alternarModo} role="group" aria-label="Visualização da agenda">
                  <Botao
                    variante={modo === 'dia' ? 'primario' : 'secundario'}
                    aria-pressed={modo === 'dia'}
                    onClick={() => definirModo('dia')}
                  >
                    Dia
                  </Botao>
                  <Botao
                    variante={modo === 'semana' ? 'primario' : 'secundario'}
                    aria-pressed={modo === 'semana'}
                    onClick={() => definirModo('semana')}
                  >
                    Semana
                  </Botao>
                </div>
              </div>

              {dataSelecionadaISO ? (
                <div className={estilos.listaDias}>
                  {agendamentosPorDia.map((dia) => (
                  <section className={estilos.dia} key={dataLocal(dia.data)}>
                    <h4>{formatarDataCompleta(dataLocal(dia.data))}</h4>
                    {dia.agendamentos.length === 0 && dia.bloqueios.length === 0 ? (
                      <p className={estilos.diaVazio}>Sem atendimentos ou bloqueios.</p>
                    ) : null}
                    {dia.agendamentos.map((item) => (
                      <article
                        className={`${estilos.itemAgenda} ${item.status === 'CANCELADO' ? estilos.itemCancelado : ''}`}
                        key={item.id}
                      >
                        <div className={estilos.horaAgenda}>
                          <strong>{formatarHora(item.inicio)}</strong>
                          <span>{formatarHora(item.fim)}</span>
                        </div>
                        <div className={estilos.detalhesAgenda}>
                          <strong>{item.procedimentoNome}</strong>
                          <span>Cliente: {item.clienteNome}</span>
                          <span>Status: {item.status.replaceAll('_', ' ').toLocaleLowerCase('pt-BR')}</span>
                        </div>
                        {statusAtivo(item.status) && Date.parse(item.inicio) > Date.now() ? (
                          <Botao
                            variante="secundario"
                            tamanho="pequeno"
                            onClick={() => void cancelarAgendamento(item.id)}
                          >
                            Cancelar
                          </Botao>
                        ) : null}
                      </article>
                    ))}
                    {dia.bloqueios.map((bloqueio) => (
                      <article className={estilos.itemBloqueio} key={bloqueio.id}>
                        <div className={estilos.horaAgenda}>
                          <strong>{formatarHora(bloqueio.inicio)}</strong>
                          <span>{formatarHora(bloqueio.fim)}</span>
                        </div>
                        <div className={estilos.detalhesAgenda}>
                          <strong>Horário bloqueado</strong>
                          <span>{bloqueio.motivo || 'Indisponibilidade'}</span>
                        </div>
                        <Botao
                          variante="secundario"
                          tamanho="pequeno"
                          onClick={() => void removerBloqueio(bloqueio)}
                        >
                          Liberar
                        </Botao>
                      </article>
                    ))}
                  </section>
                  ))}
                </div>
              ) : (
                <p className={estilos.diaVazio}>Corrija a data para consultar a agenda.</p>
              )}
            </Cartao>

            <Cartao titulo="Bloquear um horário">
              <form className={estilos.formularioBloqueio} onSubmit={enviarBloqueio}>
                <CampoData
                  id="data-bloqueio"
                  rotulo="Data"
                  required
                  value={dataBloqueio}
                  onChange={definirDataBloqueio}
                />
                <CampoTexto
                  id="inicio-bloqueio"
                  rotulo="Início (HH:mm)"
                  type="text"
                  inputMode="numeric"
                  placeholder="09:00"
                  maxLength={5}
                  pattern="([01]\d|2[0-3]):[0-5]\d"
                  title="Use o formato de 24 horas, de 00:00 a 23:59."
                  required
                  value={horaInicio}
                  onChange={(evento) => definirHoraInicio(mascararHorario(evento.target.value))}
                />
                <details className={estilos.seletorHorarios}>
                  <summary>Escolher início entre horários disponíveis</summary>
                  <div className={estilos.opcoesHorario} role="group" aria-label="Horários de início">
                    {horariosInicio.map((horario) => (
                      <Botao
                        key={horario}
                        variante={horaInicio === horario ? 'primario' : 'secundario'}
                        tamanho="pequeno"
                        aria-pressed={horaInicio === horario}
                        onClick={() => selecionarHoraInicio(horario)}
                      >
                        {horario}
                      </Botao>
                    ))}
                  </div>
                </details>
                <CampoTexto
                  id="fim-bloqueio"
                  rotulo="Fim (HH:mm)"
                  type="text"
                  inputMode="numeric"
                  placeholder="09:30"
                  maxLength={5}
                  pattern="([01]\d|2[0-3]):[0-5]\d"
                  title="Use o formato de 24 horas, de 00:00 a 23:59."
                  required
                  value={horaFim}
                  onChange={(evento) => definirHoraFim(mascararHorario(evento.target.value))}
                />
                <details className={estilos.seletorHorarios}>
                  <summary>Escolher fim entre horários disponíveis</summary>
                  <div className={estilos.opcoesHorario} role="group" aria-label="Horários de término">
                    {horariosFim.map((horario) => (
                      <Botao
                        key={horario}
                        variante={horaFim === horario ? 'primario' : 'secundario'}
                        tamanho="pequeno"
                        aria-pressed={horaFim === horario}
                        onClick={() => definirHoraFim(horario)}
                      >
                        {horario}
                      </Botao>
                    ))}
                  </div>
                </details>
                <CampoTexto
                  id="motivo-bloqueio"
                  rotulo="Motivo (opcional)"
                  maxLength={100}
                  value={motivo}
                  onChange={(evento) => definirMotivo(evento.target.value)}
                />
                <p className={estilos.ajudaBloqueio}>
                  Horários no formato de 24 horas (00:00 a 23:59). Bloqueios futuros, de segunda a sábado,
                  entre 9h e 18h, em intervalos de 30 minutos.
                </p>
                <Botao type="submit" disabled={processando || !profissionalId}>
                  {processando ? 'Salvando...' : 'Bloquear horário'}
                </Botao>
              </form>
            </Cartao>
          </section>
        </>
      ) : null}
    </main>
  )
}

// Verifica se o atendimento ocupa um horário da agenda.
function statusAtivo(status: StatusAgendamento): boolean {
  return status === 'AGUARDANDO_CONFIRMACAO' || status === 'CONFIRMADO'
}
