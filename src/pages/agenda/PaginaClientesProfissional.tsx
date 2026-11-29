/*
  PaginaClientesProfissional.tsx
  Lista clientes com atendimentos confirmados ou concluídos do profissional.
*/
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Aviso, Botao, Carregando, Cartao, EstadoVazio, TituloSecao } from '../../components/common/index.ts'
import { useAutenticacao } from '../../hooks/useAutenticacao.ts'
import {
  listarClientesVinculados,
  type ClienteVinculado,
} from '../../services/servicoClientesProfissional.ts'
import estilos from './PaginaClientesProfissional.module.css'

// Escolhe uma mensagem simples quando uma operação falha.
function erroEmTexto(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Não foi possível consultar os clientes.'
}

// Formata data e horário em português no padrão de 24 horas.
function dataEHora(inicio: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'full',
    timeStyle: 'short',
    hourCycle: 'h23',
  }).format(new Date(inicio))
}

// Carrega os clientes vinculados e apresenta as opções permitidas.
export function PaginaClientesProfissional() {
  const navegar = useNavigate()
  const { usuario } = useAutenticacao()
  const [clientes, definirClientes] = useState<ClienteVinculado[]>([])
  const [carregando, definirCarregando] = useState(true)
  const [erro, definirErro] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    if (!usuario) return
    definirErro(null)
    try {
      definirClientes(await listarClientesVinculados(usuario))
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    } finally {
      definirCarregando(false)
    }
  }, [usuario])

  useEffect(() => {
    void Promise.resolve().then(carregar)
  }, [carregar])

  return (
    <main className={estilos.pagina}>
      <header className={estilos.cabecalho}>
        <TituloSecao
          titulo="Clientes vinculados aos atendimentos"
          descricao="A lista inclui clientes com atendimento confirmado ou concluído com você."
          nivel="pagina"
        />
        <Botao variante="secundario" onClick={() => navegar('/profissional')}>Voltar</Botao>
      </header>
      {erro ? <Aviso texto={erro} tom="erro" /> : null}
      {carregando ? <Carregando texto="Consultando clientes..." /> : null}
      {!carregando ? (
        <Cartao titulo="Clientes com vínculo de atendimento">
          {clientes.length ? (
            <div className={estilos.lista}>
              {clientes.map((cliente) => (
                <article className={estilos.linha} key={cliente.clienteId}>
                  <strong>{cliente.nome}</strong>
                  <span>Último procedimento: {cliente.ultimoProcedimento}</span>
                  <span>Atendimento de referência: {dataEHora(cliente.ultimoAtendimento)}</span>
                  <span>
                    {cliente.totalAtendimentos} {cliente.totalAtendimentos === 1 ? 'atendimento' : 'atendimentos'}
                  </span>
                  {cliente.anamneseCompartilhada ? (
                    <Botao
                      variante="secundario"
                      tamanho="pequeno"
                      onClick={() => navegar(`/profissional/clientes/${encodeURIComponent(cliente.clienteId)}/anamnese`)}
                    >
                      Consultar anamnese autorizada
                    </Botao>
                  ) : (
                    <span>O cliente não autorizou o compartilhamento da anamnese.</span>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <EstadoVazio
              titulo="Nenhum cliente vinculado"
              descricao="Clientes com atendimento confirmado ou concluído aparecerão nesta lista."
            />
          )}
          <p className={estilos.nota}>
            Esta tela mostra somente informações necessárias para identificar o vínculo de atendimento. Dados de saúde não são exibidos.
          </p>
        </Cartao>
      ) : null}
    </main>
  )
}
