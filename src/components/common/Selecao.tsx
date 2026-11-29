/*
  Selecao.tsx
  Cria uma lista de opções com rótulo acess?vel.
*/
import type { SelectHTMLAttributes } from 'react'
import { juntarClasses } from '../../utils/juntarClasses.ts'
import estilos from './Campo.module.css'

/*
  Selecao.tsx
  Uma lista fechada, em que a pessoa escolhe uma opção.
  As opções chegam prontas. Este arquivo só mostra a lista.
  Cada opção tem um "valor" (o que o programa lê) e um "texto" (o que a pessoa lê).
*/

export type OpcaoSelecao = {
  valor: string
  texto: string
}

type PropriedadesSelecao = {
  id: string
  rotulo: string
  opcoes: OpcaoSelecao[]
  dica?: string
  mensagemErro?: string
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'>

// Renderiza uma lista de opções com rótulo acessível.
export function Selecao({
  id,
  rotulo,
  opcoes,
  dica,
  mensagemErro,
  className,
  ...resto
}: PropriedadesSelecao) {
  const idDica = dica ? `${id}-dica` : undefined
  const idErro = mensagemErro ? `${id}-erro` : undefined
  const descritos = [idDica, idErro].filter(Boolean).join(' ')

  return (
    <div className={estilos.campo}>
      <label className={estilos.rotulo} htmlFor={id}>
        {rotulo}
      </label>
      <select
        id={id}
        className={juntarClasses(estilos.entrada, Boolean(mensagemErro) && estilos.entradaErro, className)}
        aria-invalid={mensagemErro ? true : undefined}
        aria-describedby={descritos || undefined}
        {...resto}
      >
        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor}>
            {opcao.texto}
          </option>
        ))}
      </select>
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
