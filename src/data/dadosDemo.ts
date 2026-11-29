/*
  dadosDemo.ts
  Define os clientes, profissionais, serviços e registros iniciais fictícios.
*/
import type { Agendamento } from '../models/Agendamento.ts'
import type { Anamnese } from '../models/Anamnese.ts'
import type { BloqueioHorario } from '../models/BloqueioHorario.ts'
import type { Procedimento } from '../models/Procedimento.ts'
import type { Usuario } from '../models/Usuario.ts'
import imagemLimpeza from '../assets/procedimentos/limpeza.svg'
import imagemDrenagem from '../assets/procedimentos/drenagem.svg'

const agora = new Date().toISOString()

export const usuariosDemo: Usuario[] = [
  {
    id: 'cliente-ana',
    criadoEm: agora,
    atualizadoEm: agora,
    nome: 'Ana Martins',
    email: 'ana@clinicaelegance.test',
    telefone: '(11) 99999-0001',
    perfil: 'CLIENTE',
    ativo: true,
  },
  {
    id: 'profissional-helena',
    criadoEm: agora,
    atualizadoEm: agora,
    nome: 'Helena Duarte',
    email: 'helena@clinicaelegance.test',
    especialidade: 'Estética facial',
    perfil: 'PROFISSIONAL',
    ativo: true,
  },
  {
    id: 'administrador-clinica',
    criadoEm: agora,
    atualizadoEm: agora,
    nome: 'Administração Elegance',
    email: 'admin@clinicaelegance.test',
    perfil: 'ADMINISTRADOR',
    ativo: true,
  },
]

export const procedimentosDemo: Procedimento[] = [
  {
    id: 'procedimento-limpeza',
    criadoEm: agora,
    atualizadoEm: agora,
    nome: 'Limpeza de pele',
    descricao: 'Higienização e cuidado facial.',
    duracaoMinutos: 60,
    precoCentavos: 15000,
    imagem: imagemLimpeza,
    ativo: true,
  },
  {
    id: 'procedimento-drenagem',
    criadoEm: agora,
    atualizadoEm: agora,
    nome: 'Drenagem',
    descricao: 'Técnica manual de massagem corporal.',
    duracaoMinutos: 50,
    precoCentavos: 18000,
    imagem: imagemDrenagem,
    ativo: true,
  },
]

// Cria uma data futura fictícia para os exemplos iniciais.
function dataFutura(dias: number, hora: number): string {
  const data = new Date()
  data.setDate(data.getDate() + dias)
  data.setHours(hora, 0, 0, 0)
  return data.toISOString()
}

export const agendamentosDemo: Agendamento[] = [
  {
    id: 'agendamento-ana',
    criadoEm: agora,
    atualizadoEm: agora,
    clienteId: 'cliente-ana',
    profissionalId: 'profissional-helena',
    procedimentoId: 'procedimento-limpeza',
    inicio: dataFutura(4, 14),
    fim: dataFutura(4, 15),
    status: 'CONFIRMADO',
    precoCentavos: 15000,
  },
]

export const bloqueiosDemo: BloqueioHorario[] = [
  {
    id: 'bloqueio-helena',
    criadoEm: agora,
    atualizadoEm: agora,
    profissionalId: 'profissional-helena',
    inicio: dataFutura(5, 12),
    fim: dataFutura(5, 13),
    motivo: 'Intervalo',
  },
]

export const anamnesesDemo: Anamnese[] = [
  {
    id: 'anamnese-ana',
    criadoEm: agora,
    atualizadoEm: agora,
    clienteId: 'cliente-ana',
    respostas: {
      restricaoDeSaude: false,
      alergiasConhecidas: false,
    },
    necessitaAutorizacaoMedica: false,
    autorizacaoCompartilhamentoProfissional: true,
  },
]
