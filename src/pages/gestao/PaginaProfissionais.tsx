/*
  PaginaProfissionais.tsx
  Permite cadastrar, editar, inativar e reativar profissionais.
*/
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Aviso, Botao, CampoTexto, Carregando, Cartao, EstadoVazio, TituloSecao } from '../../components/common/index.ts'
import { useAutenticacao } from '../../hooks/useAutenticacao.ts'
import type { Profissional } from '../../models/Usuario.ts'
import {
  alterarStatusProfissional,
  listarProfissionaisGestao,
  salvarProfissional,
} from '../../services/servicoProfissionais.ts'
import estilos from './PaginaProfissionais.module.css'

// Escolhe uma mensagem simples quando uma operação falha.
function erroEmTexto(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Não foi possível gerenciar os profissionais.'
}

const formularioInicial = { id: '', nome: '', email: '', telefone: '', especialidade: '' }

// Gerencia cadastro, edição e ativação de profissionais.
export function PaginaProfissionais() {
  const navegar = useNavigate()
  const { usuario } = useAutenticacao()
  const [profissionais, definirProfissionais] = useState<Profissional[]>([])
  const [formulario, definirFormulario] = useState(formularioInicial)
  const [carregando, definirCarregando] = useState(true)
  const [salvando, definirSalvando] = useState(false)
  const [erro, definirErro] = useState<string | null>(null)
  const [mensagem, definirMensagem] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    if (!usuario) return
    definirErro(null)
    try {
      definirProfissionais(await listarProfissionaisGestao(usuario))
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    } finally {
      definirCarregando(false)
    }
  }, [usuario])

  useEffect(() => {
    void Promise.resolve().then(carregar)
  }, [carregar])

  // Valida os campos e salva o profissional pelo serviço de domínio.
  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!usuario) return
    definirSalvando(true)
    definirErro(null)
    definirMensagem(null)
    try {
      await salvarProfissional(usuario, formulario)
      definirFormulario(formularioInicial)
      definirMensagem('Profissional salvo com sucesso.')
      await carregar()
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    } finally {
      definirSalvando(false)
    }
  }

  // Pede confirmação e ativa ou inativa o profissional escolhido.
  async function alterarStatus(profissional: Profissional) {
    if (!usuario) return
    const acao = profissional.ativo ? 'inativar' : 'reativar'
    if (!window.confirm(`Deseja ${acao} ${profissional.nome}? Os registros existentes serão preservados.`)) return

    definirErro(null)
    definirMensagem(null)
    try {
      await alterarStatusProfissional(usuario, profissional.id, !profissional.ativo)
      definirMensagem(`${profissional.nome} foi ${profissional.ativo ? 'inativado' : 'reativado'}.`)
      await carregar()
    } catch (falha: unknown) {
      definirErro(erroEmTexto(falha))
    }
  }

  return (
    <main className={estilos.pagina}>
      <header className={estilos.cabecalho}>
        <TituloSecao
          titulo="Gestão de profissionais"
          descricao="Cadastre, atualize e inative profissionais sem apagar o histórico da clínica."
          nivel="pagina"
        />
        <Botao variante="secundario" onClick={() => navegar('/administrador')}>Voltar</Botao>
      </header>

      {erro ? <Aviso texto={erro} tom="erro" /> : null}
      {mensagem ? <Aviso texto={mensagem} tom="sucesso" /> : null}
      {carregando ? <Carregando texto="Carregando profissionais..." /> : null}

      {!carregando ? (
        <div className={estilos.conteudo}>
          <Cartao titulo={formulario.id ? 'Editar profissional' : 'Cadastrar profissional'}>
            <form className={estilos.formulario} onSubmit={salvar}>
              <CampoTexto
                id="nome-profissional"
                rotulo="Nome"
                autoComplete="name"
                required
                maxLength={100}
                value={formulario.nome}
                onChange={(evento) => definirFormulario({ ...formulario, nome: evento.target.value })}
              />
              <CampoTexto
                id="email-profissional"
                rotulo="E-mail de acesso"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={formulario.email}
                onChange={(evento) => definirFormulario({ ...formulario, email: evento.target.value })}
              />
              <CampoTexto
                id="telefone-profissional"
                rotulo="Telefone (opcional)"
                type="tel"
                autoComplete="tel"
                maxLength={30}
                value={formulario.telefone}
                onChange={(evento) => definirFormulario({ ...formulario, telefone: evento.target.value })}
              />
              <CampoTexto
                id="especialidade-profissional"
                rotulo="Especialidade"
                required
                maxLength={100}
                value={formulario.especialidade}
                onChange={(evento) => definirFormulario({ ...formulario, especialidade: evento.target.value })}
              />
              <div className={estilos.acoes}>
                <Botao type="submit" disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Salvar profissional'}
                </Botao>
                {formulario.id ? (
                  <Botao variante="secundario" onClick={() => definirFormulario(formularioInicial)}>
                    Cancelar edição
                  </Botao>
                ) : null}
              </div>
            </form>
            <p className={estilos.nota}>
              Contas fictícias usam a senha demonstrativa compartilhada na tela de acesso. Não cadastre senhas reais.
            </p>
          </Cartao>

          <Cartao titulo="Profissionais cadastrados">
            {profissionais.length ? (
              <div className={estilos.lista}>
                {profissionais.map((profissional) => (
                  <article className={estilos.linha} key={profissional.id}>
                    <div className={estilos.detalhes}>
                      <strong>{profissional.nome}</strong>
                      <span>{profissional.especialidade}</span>
                      <span>{profissional.email}</span>
                      {profissional.telefone ? <span>{profissional.telefone}</span> : null}
                      <span>{profissional.ativo ? 'Ativo' : 'Inativo'}</span>
                    </div>
                    <div className={estilos.acoes}>
                      <Botao
                        variante="secundario"
                        tamanho="pequeno"
                        onClick={() => {
                          definirFormulario({
                            id: profissional.id,
                            nome: profissional.nome,
                            email: profissional.email,
                            telefone: profissional.telefone ?? '',
                            especialidade: profissional.especialidade,
                          })
                          definirErro(null)
                          definirMensagem(null)
                        }}
                      >
                        Editar
                      </Botao>
                      <Botao
                        variante="secundario"
                        tamanho="pequeno"
                        onClick={() => void alterarStatus(profissional)}
                      >
                        {profissional.ativo ? 'Inativar' : 'Reativar'}
                      </Botao>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EstadoVazio
                titulo="Nenhum profissional cadastrado"
                descricao="Use o formulário para incluir o primeiro profissional."
              />
            )}
          </Cartao>
        </div>
      ) : null}
    </main>
  )
}
