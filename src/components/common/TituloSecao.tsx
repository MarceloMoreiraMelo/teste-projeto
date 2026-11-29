import estilos from './TituloSecao.module.css'

/*
  TituloSecao.tsx
  Título com um texto de apoio logo abaixo.
  nivel "pagina" usa h1 e deve aparecer uma vez em cada tela.
  nivel "secao" usa h2 para os blocos que vêm depois do título principal.
  A descrição é opcional.
*/

type PropriedadesTituloSecao = {
  titulo: string
  descricao?: string
  nivel?: 'pagina' | 'secao'
}

export function TituloSecao({ titulo, descricao, nivel = 'secao' }: PropriedadesTituloSecao) {
  return (
    <header className={estilos.bloco}>
      {nivel === 'pagina' ? <h1>{titulo}</h1> : <h2>{titulo}</h2>}
      {descricao ? <p className={estilos.descricao}>{descricao}</p> : null}
    </header>
  )
}
