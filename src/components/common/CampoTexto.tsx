/*
  CampoTexto.tsx
  Cria campos de formulário com rótulos e dicas.
*/
import type { InputHTMLAttributes } from 'react'
import { juntarClasses } from '../../utils/juntarClasses.ts'
import estilos from './Campo.module.css'

/*
  CampoTexto.tsx
  Uma caixa de uma linha, com rótulo.
  Serve para nome, e-mail, telefone e outros textos curtos.
  A mensagem de erro é opcional. Quem valida o texto é a tela, não este arquivo.
  A dica explica o campo sem ocupar o lugar do erro.
*/

type PropriedadesCampoTexto = {
  id: string
  rotulo: string
  dica?: string
  mensagemErro?: string
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>

// Renderiza um campo de uma linha com rótulo, dica e erro acessíveis.
export function CampoTexto({
  id,
  rotulo,
  dica,
  mensagemErro,
  className,
  ...resto
}: PropriedadesCampoTexto) {
  const idDica = dica ? `${id}-dica` : undefined
  const idErro = mensagemErro ? `${id}-erro` : undefined
  // Junta os textos de ajuda para o leitor de tela ler o campo e o recado juntos.
  const descritos = [idDica, idErro].filter(Boolean).join(' ')

  return (
    <div className={estilos.campo}>
      <label className={estilos.rotulo} htmlFor={id}>
        {rotulo}
      </label>
      <input
        id={id}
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
