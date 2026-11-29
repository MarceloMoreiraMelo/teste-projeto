/*
  Cartao.tsx
  Agrupa conteúdo relacionado em um cartão reutilizável.
*/
import type { ReactNode } from 'react'
import { juntarClasses } from '../../utils/juntarClasses.ts'
import estilos from './Cartao.module.css'

/*
  Cartao.tsx
  Uma caixa branca para agrupar um assunto.
  O título é opcional. O conteúdo entra como filho do componente.
  destaque liga uma faixa champanhe no topo quando o cartão precisa de um pouco mais de presença.
  O cartão não busca dados. Ele só organiza o que a tela coloca dentro dele.
*/

type PropriedadesCartao = {
  children: ReactNode
  titulo?: string
  destaque?: boolean
}

// Agrupa conteúdo relacionado em uma área visual reutilizável.
export function Cartao({ children, titulo, destaque = false }: PropriedadesCartao) {
  return (
    <article className={juntarClasses(estilos.cartao, destaque && estilos.destaque)}>
      {titulo ? <h3 className={estilos.titulo}>{titulo}</h3> : null}
      {children}
    </article>
  )
}
