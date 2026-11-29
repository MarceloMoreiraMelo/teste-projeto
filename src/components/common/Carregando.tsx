import estilos from './Carregando.module.css'

/*
  Carregando.tsx
  Mostra que a tela está esperando.
  Nesta etapa nenhuma busca de verdade usa este componente.
  Ele já fica pronto para as próximas etapas, quando os dados simulados tiverem uma espera curta.
  O texto pode ser trocado. Se ninguém passar um texto, aparece "Carregando...".
*/

type PropriedadesCarregando = {
  texto?: string
}

export function Carregando({ texto = 'Carregando...' }: PropriedadesCarregando) {
  return (
    <div className={estilos.caixa} role="status">
      <span className={estilos.circulo} aria-hidden="true" />
      <span>{texto}</span>
    </div>
  )
}
