/*
  PaginaProcedimentos.tsx
  Permite cadastrar, editar, arquivar e restaurar serviços.
*/
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Aviso, Botao, CampoTexto, Carregando, Cartao, EstadoVazio, TituloSecao } from '../../components/common/index.ts'
import { useAutenticacao } from '../../hooks/useAutenticacao.ts'
import type { Procedimento } from '../../models/Procedimento.ts'
import {
  excluirProcedimento,
  listarProcedimentos,
  restaurarProcedimento,
  salvarProcedimento,
} from '../../services/servicoProcedimentos.ts'
import { lerImagemComoDataUrl } from '../../utils/imagens.ts'
import { formatarPreco, reaisParaCentavos } from '../../utils/moeda.ts'
import estilos from './PaginaProcedimentos.module.css'

// Escolhe uma mensagem simples quando uma operação falha.
function erroEmTexto(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Não foi possível gerenciar os procedimentos.'
}

const formularioVazio = {
  id: '',
  nome: '',
  descricao: '',
  duracaoMinutos: '60',
  preco: '',
  imagem: null as string | null,
}

// Gerencia cadastro, edição, imagem e arquivamento dos serviços.
export function PaginaProcedimentos() {
  const navegar = useNavigate()
  const { usuario } = useAutenticacao()
  const [procedimentos, definirProcedimentos] = useState<Procedimento[]>([])
  const [formulario, definirFormulario] = useState(formularioVazio)
  const [carregando, definirCarregando] = useState(true)
  const [salvando, definirSalvando] = useState(false)
  const [erro, definirErro] = useState<string | null>(null)
  const [mensagem, definirMensagem] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    definirErro(null)
    try {
      definirProcedimentos(await listarProcedimentos())
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    } finally {
      definirCarregando(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(carregar)
  }, [carregar])

  // Valida o formulário e grava o serviço pelo serviço de domínio.
  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!usuario) return
    definirSalvando(true)
    definirErro(null)
    definirMensagem(null)
    try {
      await salvarProcedimento(usuario, {
        id: formulario.id || undefined,
        nome: formulario.nome,
        descricao: formulario.descricao,
        duracaoMinutos: Number(formulario.duracaoMinutos),
        precoCentavos: reaisParaCentavos(formulario.preco),
        imagem: formulario.imagem,
      })
      definirFormulario(formularioVazio)
      definirMensagem('Procedimento salvo.')
      await carregar()
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    } finally {
      definirSalvando(false)
    }
  }

  // Preenche o formulário com os dados do serviço escolhido.
  function editar(procedimento: Procedimento) {
    definirFormulario({
      id: procedimento.id,
      nome: procedimento.nome,
      descricao: procedimento.descricao,
      duracaoMinutos: String(procedimento.duracaoMinutos),
      preco: (procedimento.precoCentavos / 100).toFixed(2),
      imagem: procedimento.imagem,
    })
    definirErro(null)
    definirMensagem(null)
  }

  // Valida e carrega a imagem selecionada para a prévia.
  async function selecionarImagem(arquivo: File | undefined) {
    if (!arquivo) return
    try {
      const imagem = await lerImagemComoDataUrl(arquivo)
      definirFormulario((atual) => ({ ...atual, imagem }))
      definirErro(null)
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    }
  }

  // Desativa o serviço sem apagar os agendamentos antigos.
  async function excluir(procedimento: Procedimento) {
    if (!usuario || !window.confirm(
      `Excluir "${procedimento.nome}" dos novos agendamentos? O histórico será mantido.`,
    )) return

    definirErro(null)
    definirMensagem(null)
    try {
      await excluirProcedimento(usuario, procedimento.id)
      definirMensagem(`"${procedimento.nome}" foi excluído da lista ativa. O histórico foi preservado.`)
      if (formulario.id === procedimento.id) definirFormulario(formularioVazio)
      await carregar()
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    }
  }

  // Ativa novamente um serviço arquivado.
  async function restaurar(procedimento: Procedimento) {
    if (!usuario) return
    definirErro(null)
    definirMensagem(null)
    try {
      await restaurarProcedimento(usuario, procedimento.id)
      definirMensagem(`"${procedimento.nome}" foi restaurado e voltou a ficar disponível.`)
      await carregar()
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    }
  }

  const ativos = procedimentos.filter((item) => item.ativo)
  const arquivados = procedimentos.filter((item) => !item.ativo)

  // Monta a linha do serviço e as ações disponíveis para seu estado.
  function linhaProcedimento(procedimento: Procedimento, arquivado = false) {
    return (
      <div className={estilos.linha} key={procedimento.id}>
        <div className={estilos.detalhes}>
          {procedimento.imagem ? (
            <img className={estilos.miniatura} src={procedimento.imagem} alt="" />
          ) : (
            <div className={estilos.miniaturaVazia} aria-hidden="true">Sem imagem</div>
          )}
          <strong>{procedimento.nome}</strong>
          <span>{procedimento.descricao}</span>
          <span>
            {formatarPreco(procedimento.precoCentavos)} · {procedimento.duracaoMinutos} minutos · {arquivado ? 'Excluído' : 'Ativo'}
          </span>
        </div>
        <div className={estilos.acoes}>
          {arquivado ? (
            <Botao
              variante="secundario"
              tamanho="pequeno"
              onClick={() => void restaurar(procedimento)}
            >
              Restaurar
            </Botao>
          ) : (
            <>
              <Botao variante="secundario" tamanho="pequeno" onClick={() => editar(procedimento)}>
                Editar
              </Botao>
              <Botao
                variante="secundario"
                tamanho="pequeno"
                onClick={() => void excluir(procedimento)}
              >
                Excluir
              </Botao>
            </>
          )}
        </div>
      </div>
    )
  }

  return (
    <main className={estilos.pagina}>
      <header className={estilos.cabecalho}>
        <TituloSecao
          titulo="Gestão de procedimentos"
          descricao="Administração e profissionais podem cadastrar, editar, excluir e restaurar serviços."
          nivel="pagina"
        />
        <Botao variante="secundario" onClick={() => navegar(usuario?.perfil === 'PROFISSIONAL' ? '/profissional' : '/administrador')}>
          Voltar
        </Botao>
      </header>

      {erro ? <Aviso texto={erro} tom="erro" /> : null}
      {mensagem ? <Aviso texto={mensagem} tom="sucesso" /> : null}
      {carregando ? <Carregando texto="Carregando procedimentos..." /> : null}

      {!carregando ? (
        <div className={estilos.conteudo}>
          <Cartao titulo={formulario.id ? 'Editar procedimento' : 'Cadastrar procedimento'}>
            <form className={estilos.formulario} onSubmit={salvar}>
              <CampoTexto
                id="nome-procedimento"
                rotulo="Nome"
                required
                value={formulario.nome}
                onChange={(evento) => definirFormulario({ ...formulario, nome: evento.target.value })}
              />
              <CampoTexto
                id="descricao-procedimento"
                rotulo="Descrição"
                required
                value={formulario.descricao}
                onChange={(evento) => definirFormulario({ ...formulario, descricao: evento.target.value })}
              />
              <CampoTexto
                id="duracao-procedimento"
                rotulo="Duração (minutos)"
                type="number"
                min={15}
                max={480}
                step={1}
                required
                value={formulario.duracaoMinutos}
                onChange={(evento) => definirFormulario({ ...formulario, duracaoMinutos: evento.target.value })}
              />
              <CampoTexto
                id="preco-procedimento"
                rotulo="Preço (R$)"
                type="number"
                min={1}
                max={1_000_000}
                step={0.01}
                required
                value={formulario.preco}
                onChange={(evento) => definirFormulario({ ...formulario, preco: evento.target.value })}
              />
              <div className={estilos.campoImagem}>
                <label htmlFor="imagem-procedimento">Imagem do procedimento</label>
                <input
                  id="imagem-procedimento"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(evento) => void selecionarImagem(evento.target.files?.[0])}
                />
                <p>JPG, PNG ou WebP · até 1 MB</p>
                {formulario.imagem ? (
                  <div className={estilos.previaImagem}>
                    <img src={formulario.imagem} alt="Prévia da imagem do procedimento" />
                    <Botao
                      variante="secundario"
                      tamanho="pequeno"
                      onClick={() => definirFormulario((atual) => ({ ...atual, imagem: null }))}
                    >
                      Remover imagem
                    </Botao>
                  </div>
                ) : (
                  <p>Nenhuma imagem selecionada.</p>
                )}
              </div>
              <div className={estilos.acoes}>
                <Botao type="submit" disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Salvar procedimento'}
                </Botao>
                {formulario.id ? (
                  <Botao variante="secundario" onClick={() => definirFormulario(formularioVazio)}>
                    Cancelar edição
                  </Botao>
                ) : null}
              </div>
            </form>
          </Cartao>

          <div className={estilos.listas}>
            <Cartao titulo="Procedimentos ativos">
              {ativos.length ? (
                <div className={estilos.lista}>{ativos.map((item) => linhaProcedimento(item))}</div>
              ) : (
                <EstadoVazio titulo="Nenhum procedimento ativo" descricao="Cadastre um procedimento para disponibilizá-lo." />
              )}
            </Cartao>

            <Cartao titulo="Excluídos (podem ser restaurados)">
              {arquivados.length ? (
                <div className={estilos.lista}>{arquivados.map((item) => linhaProcedimento(item, true))}</div>
              ) : (
                <EstadoVazio titulo="Nenhum procedimento excluído" descricao="Os procedimentos excluídos aparecerão aqui." />
              )}
              <p>
                Excluir remove o procedimento dos novos agendamentos, mas mantém os registros antigos.
              </p>
            </Cartao>
          </div>
        </div>
      ) : null}
    </main>
  )
}
