/*
  main.tsx
  Inicia o React, prepara a página e carrega os dados fictícios.
*/
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './styles/global.css'

/*
  main.tsx
  Este é o primeiro arquivo da aplicação.
  Ele procura a caixa vazia "root" do index.html e desenha o App dentro dela.
  O StrictMode pede para o React avisar sobre hábitos que podem gerar erro.
  Ele não muda o que a pessoa vê na tela.
*/

// A caixa "root" existe no index.html. O ponto de exclamação diz ao TypeScript que ela foi encontrada.
const caixaDaPagina = document.getElementById('root')!

createRoot(caixaDaPagina).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
