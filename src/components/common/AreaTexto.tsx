/*
  AreaTexto.tsx
  Cria um campo de texto com várias linhas e rótulo acess?vel.
*/
import type { TextareaHTMLAttributes } from 'react'
import { juntarClasses } from '../../utils/juntarClasses.ts'
import estilos from './Campo.module.css'

/*
  AreaTexto.tsx
  Uma caixa de várias linhas.
  Serve para observações e textos mais longos.
  Usa o mesmo visual do CampoTexto para a pessoa reconhecer que os dois são campos.
  O número de linhas visíveis começa em 4 e pode ser mudado por quem usa o componente.
*/

type PropriedadesAreaTexto = {
  id: string
  rotulo: string
  dica?: string
  mensagemErro?: string
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>

// Renderiza um campo de texto com várias linhas e rótulo acessível.
export function AreaTexto({
  id,
  rotulo,
  dica,
  mensagemErro,
  className,
  rows = 4,
  ...resto
}: PropriedadesAreaTexto) {
  const idDica = dica ? `${id}-dica` : undefined
  const idErro = mensagemErro ? `${id}-erro` : undefined
  const descritos = [idDica, idErro].filter(Boolean).join(' ')

  return (
    <div className={estilos.campo}>
      <label className={estilos.rotulo} htmlFor={id}>
        {rotulo}
      </label>
      <textarea
        id={id}
        rows={rows}
        className={juntarClasses(estilos.entrada, Boolean(mensagemErro) && estilos.entradaErro, className)}
        aria-invalid={mensagemErro ? true : undefined}
        aria-describedby={descritos || undefined}
        {...resto}
      />
      {dica ? (
        <p id={idDica} className={estilos.dica}>
          {dica}
        </p>
      ) : null}
      {mensagemErro ? (
        <p id={idErro} className={estilos.erro} role="alert">
          {mensagemErro}
        </p>
      ) : null}
    </div>
  )
}
