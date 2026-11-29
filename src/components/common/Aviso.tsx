import { juntarClasses } from '../../utils/juntarClasses.ts'
import estilos from './Aviso.module.css'

/*
  Aviso.tsx
  Mostra uma mensagem curta de sucesso, erro ou informação.
  A tela decide quando o aviso aparece e qual texto ele leva.
  Este arquivo não guarda a mensagem em lugar nenhum.
*/

type PropriedadesAviso = {
  texto: string
  tom?: 'informacao' | 'sucesso' | 'erro'
}

export function Aviso({ texto, tom = 'informacao' }: PropriedadesAviso) {
  const classeDoTom =
    tom === 'sucesso' ? estilos.sucesso : tom === 'erro' ? estilos.erro : estilos.informacao

  return (
    <p className={juntarClasses(estilos.aviso, classeDoTom)} role={tom === 'erro' ? 'alert' : 'status'}>
      {texto}
    </p>
  )
}
