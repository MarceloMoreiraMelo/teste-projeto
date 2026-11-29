/*
  index.ts
  Ponto único para pegar os componentes visuais básicos.
  Uma tela pode importar daqui em vez de abrir o arquivo de cada componente.
  Se um componente mudar de arquivo, a tela continua importando deste índice.
*/

export { AreaTexto } from './AreaTexto.tsx'
export { Aviso } from './Aviso.tsx'
export { Botao } from './Botao.tsx'
export { CampoData } from './CampoData.tsx'
export { CampoTexto } from './CampoTexto.tsx'
export { Carregando } from './Carregando.tsx'
export { Cartao } from './Cartao.tsx'
export { EstadoVazio } from './EstadoVazio.tsx'
export { Etiqueta } from './Etiqueta.tsx'
export { Selecao } from './Selecao.tsx'
export type { OpcaoSelecao } from './Selecao.tsx'
export { TituloSecao } from './TituloSecao.tsx'
