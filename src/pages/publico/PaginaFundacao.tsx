/*
  PaginaFundacao.tsx
  Apresenta a entrada pública e as áreas disponíveis.
*/
import { useNavigate } from 'react-router-dom'
import { Botao, Cartao, TituloSecao } from '../../components/common/index.ts'
import estilos from './PaginaFundacao.module.css'

const areas = [
  {
    titulo: 'Área do cliente',
    descricao: 'Acesso a cadastro, agendamentos, histórico e anamnese.',
  },
  {
    titulo: 'Área profissional',
    descricao: 'Agenda de atendimentos, clientes autorizados e horários.',
  },
  {
    titulo: 'Área administrativa',
    descricao: 'Gestão de agendamentos, procedimentos e profissionais.',
  },
]

// Apresenta a página pública e os caminhos de acesso à demonstração.
export function PaginaFundacao() {
  const navegar = useNavigate()

  return (
    <main className={estilos.pagina}>
      <header className={estilos.cabecalho}>
        <div className={estilos.marca}>
          <span className={estilos.simbolo} aria-hidden="true">
            E
          </span>
          Clínica Elegance
        </div>
        <TituloSecao
          titulo="Cuidado, organização e confiança"
          descricao="A base do sistema está pronta para receber os fluxos da clínica por etapas."
          nivel="pagina"
        />
        <Botao onClick={() => navegar('/entrar')}>Acessar demonstração</Botao>
      </header>

      <section className={estilos.grade} aria-label="Áreas previstas do sistema">
        {areas.map((area) => (
          <Cartao key={area.titulo} titulo={area.titulo}>
            <p className={estilos.textoCartao}>{area.descricao}</p>
          </Cartao>
        ))}
      </section>

      <p className={estilos.rodape}>Ambiente demonstrativo · Nenhum dado real é utilizado.</p>
    </main>
  )
}
