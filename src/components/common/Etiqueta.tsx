/*
  Etiqueta.tsx
  Apresenta um pequeno rótulo de status ou categoria.
*/
import type { ReactNode } from 'react'
import { juntarClasses } from '../../utils/juntarClasses.ts'
import estilos from './Etiqueta.module.css'

/*
  Etiqueta.tsx
  Um selo curto ao lado de um nome ou de um horário.
  Ela só muda a cor. Não decide se um atendimento está marcado ou cancelado.
  Quem usa a etiqueta escolhe o tom e escreve o texto.
*/

type PropriedadesEtiqueta = {
  children: ReactNode
  tom?: 'azul' | 'neutro' | 'champanhe' | 'erro'
}

// Apresenta um status ou categoria em formato compacto.
export function Etiqueta({ children, tom = 'azul' }: PropriedadesEtiqueta) {
  const classeDoTom = {
    azul: estilos.azul,
    neutro: estilos.neutro,
    champanhe: estilos.champanhe,
    erro: estilos.erro,
  }[tom]

  return <span className={juntarClasses(estilos.etiqueta, classeDoTom)}>{children}</span>
}
