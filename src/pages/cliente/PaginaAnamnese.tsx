/*
  PaginaAnamnese.tsx
  Permite preencher a ficha e controlar seu compartilhamento.
*/
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Aviso, Botao, CampoTexto, Carregando, Cartao, TituloSecao } from '../../components/common/index.ts'
import { useAutenticacao } from '../../hooks/useAutenticacao.ts'
import { obterAnamnese, salvarAnamnese } from '../../services/servicoAnamnese.ts'
import type { Anamnese } from '../../models/Anamnese.ts'
import estilos from './PaginaAnamnese.module.css'

// Escolhe uma mensagem simples quando uma operação falha.
function erroEmTexto(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Não foi possível salvar a anamnese.'
}

// Carrega e salva as respostas e autorizações da ficha.
export function PaginaAnamnese() {
  const navegar = useNavigate()
  const { usuario } = useAutenticacao()
  const [anamnese, definirAnamnese] = useState<Anamnese | null>(null)
  const [possuiRestricao, definirPossuiRestricao] = useState(false)
  const [descricaoRestricao, definirDescricaoRestricao] = useState('')
  const [alergiasConhecidas, definirAlergiasConhecidas] = useState(false)
  const [descricaoAlergias, definirDescricaoAlergias] = useState('')
  const [autorizacao, definirAutorizacao] = useState(false)
  const [autorizacaoCompartilhamento, definirAutorizacaoCompartilhamento] = useState(false)
  const [carregando, definirCarregando] = useState(true)
  const [salvando, definirSalvando] = useState(false)
  const [erro, definirErro] = useState<string | null>(null)
  const [mensagem, definirMensagem] = useState<string | null>(null)

  useEffect(() => {
    let ativo = true
    // Busca as respostas salvas e preenche o formulário.
    async function carregar() {
      if (!usuario) return
      try {
        const dados = await obterAnamnese(usuario.id)
        if (!ativo) return
        definirAnamnese(dados)
        definirPossuiRestricao(dados?.respostas.possuiRestricao === true)
        definirDescricaoRestricao(String(dados?.respostas.descricaoRestricao ?? ''))
        definirAlergiasConhecidas(dados?.respostas.alergiasConhecidas === true)
        definirDescricaoAlergias(String(dados?.respostas.descricaoAlergias ?? ''))
        definirAutorizacao(dados?.autorizacaoMedicaConfirmada === true)
        definirAutorizacaoCompartilhamento(dados?.autorizacaoCompartilhamentoProfissional === true)
      } catch (falha: unknown) {
        if (ativo) definirErro(erroEmTexto(falha))
      } finally {
        if (ativo) definirCarregando(false)
      }
    }
    void carregar()
    return () => { ativo = false }
  }, [usuario])

  // Valida as respostas e salva também as autorizações escolhidas.
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!usuario) return
    definirSalvando(true)
    definirErro(null)
    definirMensagem(null)

    try {
      const salva = await salvarAnamnese(
        usuario.id,
        {
          possuiRestricao,
          descricaoRestricao: descricaoRestricao.trim(),
          alergiasConhecidas,
          descricaoAlergias: descricaoAlergias.trim(),
        },
        autorizacao,
        autorizacaoCompartilhamento,
      )
      definirAnamnese(salva)
      definirMensagem('Anamnese salva e atualizada.')
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    } finally {
      definirSalvando(false)
    }
  }

  const precisaAutorizacao = possuiRestricao

  return (
    <main className={estilos.pagina}>
      <header className={estilos.cabecalho}>
        <TituloSecao
          titulo="Anamnese digital"
          descricao="Informe apenas dados fictícios nesta demonstração."
          nivel="pagina"
        />
        <Botao variante="secundario" onClick={() => navegar('/cliente')}>Voltar</Botao>
      </header>

      {carregando ? <Carregando texto="Carregando anamnese..." /> : null}
      {erro ? <Aviso texto={erro} tom="erro" /> : null}
      {mensagem ? <Aviso texto={mensagem} tom="sucesso" /> : null}
      {anamnese?.necessitaAutorizacaoMedica && !anamnese.autorizacaoMedicaConfirmada ? (
        <Aviso texto="Há uma restrição informada. É necessária autorização médica antes do procedimento." />
      ) : null}

      {!carregando ? (
        <Cartao titulo="Informações de saúde">
          <form className={estilos.formulario} onSubmit={enviar}>
            <label className={estilos.opcao}>
              <input
                type="checkbox"
                checked={possuiRestricao}
                onChange={(evento) => {
                  definirPossuiRestricao(evento.target.checked)
                  if (!evento.target.checked) definirAutorizacao(false)
                }}
              />
              Tenho uma restrição de saúde que pode afetar o procedimento.
            </label>

            {possuiRestricao ? (
              <>
                <CampoTexto
                  id="descricao-restricao"
                  rotulo="Descreva a restrição"
                  required
                  value={descricaoRestricao}
                  onChange={(evento) => definirDescricaoRestricao(evento.target.value)}
                />
                <label className={estilos.opcao}>
                  <input
                    type="checkbox"
                    checked={autorizacao}
                    onChange={(evento) => definirAutorizacao(evento.target.checked)}
                  />
                  Confirmo que tenho autorização médica prévia para realizar o procedimento.
                </label>
                <Aviso texto="Esta confirmação é apenas demonstrativa; não substitui a verificação de documentos pela clínica." />
              </>
            ) : null}

            <label className={estilos.opcao}>
              <input
                type="checkbox"
                checked={alergiasConhecidas}
                onChange={(evento) => definirAlergiasConhecidas(evento.target.checked)}
              />
              Tenho alergias conhecidas.
            </label>
            {alergiasConhecidas ? (
              <CampoTexto
                id="descricao-alergias"
                rotulo="Descreva as alergias"
                required
                value={descricaoAlergias}
                onChange={(evento) => definirDescricaoAlergias(evento.target.value)}
              />
            ) : null}

            <label className={estilos.opcao}>
              <input
                type="checkbox"
                checked={autorizacaoCompartilhamento}
                onChange={(evento) => definirAutorizacaoCompartilhamento(evento.target.checked)}
              />
              Autorizo o profissional responsável por meus atendimentos a consultar esta anamnese. Posso retirar esta autorização a qualquer momento.
            </label>

            {precisaAutorizacao && !autorizacao ? (
              <Aviso texto="O agendamento de procedimentos ficará indisponível até confirmar a autorização médica." />
            ) : null}

            <Botao type="submit" disabled={salvando}>
              {salvando ? 'Salvando...' : anamnese ? 'Atualizar anamnese' : 'Salvar anamnese'}
            </Botao>
          </form>
        </Cartao>
      ) : null}
    </main>
  )
}
