/*
  EstadoVazio.tsx
  Explica quando uma lista não possui itens para mostrar.
*/
import type { ReactNode } from 'react'
import estilos from './EstadoVazio.module.css'

/*
  EstadoVazio.tsx
  Mensagem para uma lista sem itens.
  Título e descrição são obrigatórios para a pessoa entender o que falta.
  O espaço "children" é opcional e serve para colocar um botão, se a tela quiser.
*/

type PropriedadesEstadoVazio = {
  titulo: string
  descricao: string
  children?: ReactNode
}

// Explica que não há itens e orienta a próxima ação.
export function EstadoVazio({ titulo, descricao, children }: PropriedadesEstadoVazio) {
  return (
    <div className={estilos.caixa}>
      <h3 className={estilos.titulo}>{titulo}</h3>
      <p className={estilos.descricao}>{descricao}</p>
      {children ? <div className={estilos.acao}>{children}</div> : null}
    </div>
  )
}
