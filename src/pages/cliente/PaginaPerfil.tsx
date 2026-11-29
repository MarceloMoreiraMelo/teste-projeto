/*
  PaginaPerfil.tsx
  Permite consultar e atualizar os dados do cliente.
*/
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Aviso, Botao, CampoTexto, Cartao, TituloSecao } from '../../components/common/index.ts'
import { useAutenticacao } from '../../hooks/useAutenticacao.ts'
import estilos from './PaginaPerfil.module.css'

// Carrega e permite atualizar os dados de contato do cliente.
export function PaginaPerfil() {
  const navegar = useNavigate()
  const { usuario, atualizarPerfil } = useAutenticacao()
  const [nome, definirNome] = useState(usuario?.nome ?? '')
  const [telefone, definirTelefone] = useState(usuario?.telefone ?? '')
  const [erro, definirErro] = useState<string | null>(null)
  const [mensagem, definirMensagem] = useState<string | null>(null)
  const [salvando, definirSalvando] = useState(false)

  // Valida nome e telefone e pede ao serviço para atualizar o perfil.
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    definirErro(null)
    definirMensagem(null)
    definirSalvando(true)
    try {
      await atualizarPerfil({ nome, telefone })
      definirMensagem('Perfil atualizado.')
    } catch (falha: unknown) {
      definirErro(falha instanceof Error ? falha.message : 'Não foi possível atualizar o perfil.')
    } finally {
      definirSalvando(false)
    }
  }

  return (
    <main className={estilos.pagina}>
      <header className={estilos.cabecalho}>
        <TituloSecao titulo="Meu perfil" descricao="Atualize seus dados demonstrativos." nivel="pagina" />
        <Botao variante="secundario" onClick={() => navegar('/cliente')}>Voltar</Botao>
      </header>
      <Cartao>
        {erro ? <Aviso texto={erro} tom="erro" /> : null}
        {mensagem ? <Aviso texto={mensagem} tom="sucesso" /> : null}
        <form className={estilos.formulario} onSubmit={enviar}>
          <CampoTexto id="nome-perfil" rotulo="Nome" required value={nome} onChange={(evento) => definirNome(evento.target.value)} />
          <CampoTexto id="email-perfil" rotulo="E-mail" type="email" value={usuario?.email ?? ''} disabled />
          <CampoTexto id="telefone-perfil" rotulo="Telefone" type="tel" required value={telefone} onChange={(evento) => definirTelefone(evento.target.value)} />
          <Botao type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar alterações'}</Botao>
        </form>
      </Cartao>
    </main>
  )
}
