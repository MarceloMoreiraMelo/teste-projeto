/*
  Botao.tsx
  Padroniza os botões e suas variações visuais.
*/
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { juntarClasses } from '../../utils/juntarClasses.ts'
import estilos from './Botao.module.css'

/*
  Botao.tsx
  Desenha um botão reutilizável.
  Este arquivo não sabe o que o clique faz.
  A tela que usa o botão entrega a ação em onClick.
  variante "primario" é a ação principal, em azul.
  variante "secundario" é uma ação de apoio, em cinza.
  larguraTotal faz o botão ocupar a linha inteira, o que ajuda no celular.
  tamanho "pequeno" serve para listas, onde um botão alto ocuparia espaço demais.
*/

type PropriedadesBotao = {
  children: ReactNode
  variante?: 'primario' | 'secundario'
  larguraTotal?: boolean
  tamanho?: 'normal' | 'pequeno'
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>

// Renderiza um botão padronizado com a ação recebida da tela.
export function Botao({
  children,
  variante = 'primario',
  larguraTotal = false,
  tamanho = 'normal',
  className,
  type = 'button',
  ...resto
}: PropriedadesBotao) {
  // O type padrão é "button" para um clique não enviar um formulário por acidente.
  const classes = juntarClasses(
    estilos.botao,
    variante === 'secundario' ? estilos.secundario : estilos.primario,
    larguraTotal && estilos.larguraTotal,
    tamanho === 'pequeno' && estilos.pequeno,
    className,
  )

  return (
    <button type={type} className={classes} {...resto}>
      {children}
    </button>
  )
}
