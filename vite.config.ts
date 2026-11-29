import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/*
  Configuração do Vite.
  O Vite é a ferramenta que abre o projeto no navegador e junta os arquivos.
  O plugin do React ensina o Vite a entender os arquivos .tsx.
  Nesta etapa não há endereço de servidor Java aqui.
  Quando a API existir, a URL ficará em src/config, não neste arquivo.
*/
export default defineConfig({
  plugins: [react()],
})
