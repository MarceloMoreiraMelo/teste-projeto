/*
  regrasNegocio.ts
  Centraliza horários de funcionamento e regras de cancelamento.
*/
export const REGRAS_NEGOCIO = {
  antecedenciaCancelamentoHoras: 24,
  horaInicioAtendimento: 9,
  horaFimAtendimento: 18,
  intervaloAgendaMinutos: 30,
} as const
