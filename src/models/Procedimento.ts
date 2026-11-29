import type { Entidade } from './Entidade.ts'

export interface Procedimento extends Entidade {
  nome: string
  descricao: string
  duracaoMinutos: number
  precoCentavos: number
  imagem: string | null
  ativo: boolean
}
