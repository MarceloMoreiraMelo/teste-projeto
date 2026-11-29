/*
  repositorios.ts
  Cria os repositórios locais usados pelos serviços.
*/
import type { Agendamento } from '../../models/Agendamento.ts'
import type { Anamnese } from '../../models/Anamnese.ts'
import type { BloqueioHorario } from '../../models/BloqueioHorario.ts'
import type { Procedimento } from '../../models/Procedimento.ts'
import type { Sessao } from '../../models/Sessao.ts'
import type { Usuario } from '../../models/Usuario.ts'
import type { RepositorioAgendamento } from '../interfaces/RepositorioAgendamento.ts'
import type { RepositorioAnamnese } from '../interfaces/RepositorioAnamnese.ts'
import type { RepositorioBloqueioHorario } from '../interfaces/RepositorioBloqueioHorario.ts'
import type { RepositorioProcedimento } from '../interfaces/RepositorioProcedimento.ts'
import { CHAVES_ARMAZENAMENTO } from '../../config/chavesArmazenamento.ts'
import { RepositorioLocalStorage } from './RepositorioLocalStorage.ts'

export const repositorioUsuarios = new RepositorioLocalStorage<Usuario>(
  CHAVES_ARMAZENAMENTO.usuarios,
)

const repositorioProcedimentosBase = new RepositorioLocalStorage<Procedimento>(
  CHAVES_ARMAZENAMENTO.procedimentos,
)

export const repositorioProcedimentos = Object.assign(
  repositorioProcedimentosBase,
  {
    async listarAtivos() {
      return (await repositorioProcedimentosBase.listar()).filter((procedimento) => procedimento.ativo)
    },
  },
) satisfies RepositorioLocalStorage<Procedimento> & RepositorioProcedimento

const repositorioAgendamentosBase = new RepositorioLocalStorage<Agendamento>(
  CHAVES_ARMAZENAMENTO.agendamentos,
)

export const repositorioAgendamentos = Object.assign(
  repositorioAgendamentosBase,
  {
    async listarPorCliente(clienteId: string) {
      return (await repositorioAgendamentosBase.listar()).filter((item) => item.clienteId === clienteId)
    },
    async listarPorProfissional(profissionalId: string) {
      return (await repositorioAgendamentosBase.listar()).filter((item) => item.profissionalId === profissionalId)
    },
  },
) satisfies RepositorioLocalStorage<Agendamento> & RepositorioAgendamento

const repositorioBloqueiosBase = new RepositorioLocalStorage<BloqueioHorario>(
  CHAVES_ARMAZENAMENTO.bloqueios,
)

export const repositorioBloqueios = Object.assign(
  repositorioBloqueiosBase,
  {
    async listarPorProfissional(profissionalId: string) {
      return (await repositorioBloqueiosBase.listar()).filter((item) => item.profissionalId === profissionalId)
    },
  },
) satisfies RepositorioLocalStorage<BloqueioHorario> & RepositorioBloqueioHorario

const repositorioAnamnesesBase = new RepositorioLocalStorage<Anamnese>(
  CHAVES_ARMAZENAMENTO.anamneses,
)

export const repositorioAnamneses = Object.assign(
  repositorioAnamnesesBase,
  {
    async buscarPorCliente(clienteId: string) {
      return (await repositorioAnamnesesBase.listar()).find((item) => item.clienteId === clienteId) ?? null
    },
  },
) satisfies RepositorioLocalStorage<Anamnese> & RepositorioAnamnese

export const repositorioSessoes = new RepositorioLocalStorage<Sessao>(
  CHAVES_ARMAZENAMENTO.sessoes,
)
