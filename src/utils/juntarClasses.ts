/*
  juntarClasses.ts
  Junta vários nomes de classe CSS em um texto só.
  Nomes vazios são ignorados.
  Um componente usa isso para ligar um estilo extra só quando precisa,
  sem deixar espaços sobrando no atributo class.
  Exemplo: juntarClasses('botao', falso, 'primario') devolve "botao primario".
*/

export function juntarClasses(...partes: Array<string | false | undefined>) {
  return partes.filter((parte) => Boolean(parte)).join(' ')
}
