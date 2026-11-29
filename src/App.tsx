/*
  App.tsx
  Monta a aplicação dentro do sistema de rotas.
*/
import { BrowserRouter } from 'react-router-dom'
import { ProvedorAutenticacao } from './contexts/ProvedorAutenticacao.tsx'
import { Rotas } from './routes/Rotas.tsx'

export default function App() {
  return (
    <BrowserRouter>
      <ProvedorAutenticacao>
        <Rotas />
      </ProvedorAutenticacao>
    </BrowserRouter>
  )
}
