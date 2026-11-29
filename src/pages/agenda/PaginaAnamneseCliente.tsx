/*
  PaginaAnamneseCliente.tsx
  Exibe para leitura a anamnese autorizada de um cliente.
*/
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Aviso, Botao, Carregando, Cartao, EstadoVazio, TituloSecao } from '../../components/common/index.ts'
import { useAutenticacao } from '../../hooks/useAutenticacao.ts'
import {
  obterAnamneseParaProfissional,
  type AnamneseProfissional,
} from '../../services/servicoAnamnese.ts'
import estilos from './PaginaAnamneseCliente.module.css'

const rotulos: Record<string, string> = {
  possuiRestricao: 'Possui restrição de saúde',
  restricaoDeSaude: 'Restrição de saúde',
  descricaoRestricao: 'Descrição da restrição',
  alergiasConhecidas: 'Possui alergias conhecidas',
  descricaoAlergias: 'Descrição das alergias',
}

// Converte respostas booleanas em Sim ou Não para leitura.
function formatarResposta(valor: string | boolean): string {
  if (typeof valor === 'boolean') return valor ? 'Sim' : 'Não'
  return valor.trim() || 'Não informado'
}

// Escolhe uma mensagem simples quando uma operação falha.
function erroEmTexto(erro: unknown): string {
  return erro instanceof Error ? erro.message : 'Não foi possível consultar a anamnese.'
}

// Carrega a anamnese somente depois de verificar vínculo e consentimento.
export function PaginaAnamneseCliente() {
  const navegar = useNavigate()
  const { clienteId = '' } = useParams()
  const { usuario } = useAutenticacao()
  const [dados, definirDados] = useState<AnamneseProfissional | null>(null)
  const [carregando, definirCarregando] = useState(true)
  const [erro, definirErro] = useState<string | null>(null)

  useEffect(() => {
    let ativo = true
    // Verifica o vínculo e o consentimento antes de buscar a ficha.
    async function carregar() {
      if (!usuario || !clienteId) {
        definirErro('Não foi possível identificar o cliente.')
        definirCarregando(false)
        return
      }
      try {
        const resultado = await obterAnamneseParaProfissional(usuario, clienteId)
        if (ativo) definirDados(resultado)
      } catch (falha: unknown) {
        if (ativo) definirErro(erroEmTexto(falha))
      } finally {
        if (ativo) definirCarregando(false)
      }
    }
    void carregar()
    return () => { ativo = false }
  }, [clienteId, usuario])

  const respostas = dados ? Object.entries(dados.anamnese.respostas) : []

  return (
    <main className={estilos.pagina}>
      <header className={estilos.cabecalho}>
        <TituloSecao
          titulo="Anamnese do cliente"
          descricao={dados ? `Ficha de ${dados.clienteNome}. Consulta somente para leitura.` : 'Consulta protegida por vínculo e autorização do cliente.'}
          nivel="pagina"
        />
        <Botao variante="secundario" onClick={() => navegar('/profissional/clientes')}>Voltar aos clientes</Botao>
      </header>

      <Aviso texto="Informações de saúde são sensíveis. Consulte somente para preparar um atendimento autorizado e não compartilhe os dados fora da clínica." />
      {erro ? <Aviso texto={erro} tom="erro" /> : null}
      {carregando ? <Carregando texto="Verificando autorização e carregando anamnese..." /> : null}

      {!carregando && !erro && !dados ? (
        <EstadoVazio
          titulo="Anamnese indisponível"
          descricao="A ficha só pode ser consultada quando há atendimento confirmado ou concluído e autorização do cliente."
        />
      ) : null}

      {dados ? (
        <>
          {dados.anamnese.necessitaAutorizacaoMedica &&
          !dados.anamnese.autorizacaoMedicaConfirmada ? (
            <Aviso texto="A ficha informa uma restrição de saúde sem confirmação de autorização médica. Verifique a situação antes de realizar o procedimento." />
          ) : null}
          <Cartao titulo="Informações declaradas pelo cliente">
            {respostas.length ? (
              <dl className={estilos.respostas}>
                {respostas.map(([chave, valor]) => (
                  <div className={estilos.resposta} key={chave}>
                    <dt>{rotulos[chave] ?? chave.replaceAll(/([A-Z])/g, ' $1').replace(/^./, (letra) => letra.toLocaleUpperCase('pt-BR'))}</dt>
                    <dd>{formatarResposta(valor)}</dd>
                  </div>
                ))}
                {dados.anamnese.necessitaAutorizacaoMedica ? (
                  <div className={estilos.resposta}>
                    <dt>Autorização médica confirmada pelo cliente</dt>
                    <dd>{dados.anamnese.autorizacaoMedicaConfirmada ? 'Sim' : 'Não'}</dd>
                  </div>
                ) : null}
              </dl>
            ) : (
              <EstadoVazio
                titulo="Ficha sem respostas"
                descricao="O cliente autorizou o acesso, mas ainda não preencheu as respostas da anamnese."
              />
            )}
          </Cartao>
          <p className={estilos.nota}>
            Esta ficha é uma declaração demonstrativa do cliente e não substitui avaliação profissional ou documentação médica.
          </p>
        </>
      ) : null}
    </main>
  )
}
