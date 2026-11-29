/*
  Anamnese.ts
  Define as respostas de saúde e autorizações da ficha.
*/
import type { Entidade } from './Entidade.ts'

export interface Anamnese extends Entidade {
  clienteId: string
  respostas: Record<string, string | boolean>
  necessitaAutorizacaoMedica: boolean
  autorizacaoMedicaConfirmada?: boolean
  autorizacaoCompartilhamentoProfissional?: boolean
}
