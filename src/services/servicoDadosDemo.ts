/*
  servicoDadosDemo.ts
  Inicializa, migra e restaura os dados fictícios.
*/
import {
  agendamentosDemo,
  anamnesesDemo,
  bloqueiosDemo,
  procedimentosDemo,
  usuariosDemo,
} from '../data/dadosDemo.ts'
import {
  repositorioAgendamentos,
  repositorioAnamneses,
  repositorioBloqueios,
  repositorioProcedimentos,
  repositorioSessoes,
  repositorioUsuarios,
} from '../repositories/local-storage/repositorios.ts'

// Completa registros criados por versões anteriores.
async function migrarProcedimentosAntigos(): Promise<void> {
  const procedimentosSalvos = await repositorioProcedimentos.listar()
  const modelos = new Map(procedimentosDemo.map((item) => [item.id, item]))

  for (const procedimento of procedimentosSalvos) {
    const modelo = modelos.get(procedimento.id)
    const precoValido =
      Number.isInteger(procedimento.precoCentavos) &&
      procedimento.precoCentavos >= 100 &&
      procedimento.precoCentavos <= 100_000_000
    const precoCentavos = precoValido
      ? procedimento.precoCentavos
      : modelo?.precoCentavos ?? 10000
    const imagemValida =
      typeof procedimento.imagem === 'string' || procedimento.imagem === null
    const imagem = imagemValida
      ? procedimento.imagem
      : modelo?.imagem ?? null

    if (
      precoCentavos !== procedimento.precoCentavos ||
      imagem !== procedimento.imagem
    ) {
      await repositorioProcedimentos.atualizar(procedimento.id, {
        precoCentavos,
        imagem,
      })
    }
  }
}

// Cria dados fictícios se ainda não existirem no navegador.
export async function inicializarDadosDemo(): Promise<void> {
  await Promise.all([
    repositorioUsuarios.inicializar(usuariosDemo),
    repositorioProcedimentos.inicializar(procedimentosDemo),
    repositorioAgendamentos.inicializar(agendamentosDemo),
    repositorioBloqueios.inicializar(bloqueiosDemo),
    repositorioAnamneses.inicializar(anamnesesDemo),
    repositorioSessoes.inicializar([]),
  ])
  await migrarProcedimentosAntigos()
}

// Substitui alterações locais pelos dados fictícios originais.
export async function restaurarDadosDemo(): Promise<void> {
  await Promise.all([
    repositorioUsuarios.restaurar(usuariosDemo),
    repositorioProcedimentos.restaurar(procedimentosDemo),
    repositorioAgendamentos.restaurar(agendamentosDemo),
    repositorioBloqueios.restaurar(bloqueiosDemo),
    repositorioAnamneses.restaurar(anamnesesDemo),
    repositorioSessoes.restaurar([]),
  ])
}
