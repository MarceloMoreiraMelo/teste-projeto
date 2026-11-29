/*
  StatusAgendamento.ts
  Lista os estados possíveis de um atendimento.
*/
export type StatusAgendamento =
  | 'AGUARDANDO_CONFIRMACAO'
  | 'CONFIRMADO'
  | 'CANCELADO'
  | 'CONCLUIDO'
