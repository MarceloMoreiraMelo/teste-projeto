/*
  imagens.ts
  Valida imagens e as prepara para o armazenamento demonstrativo.
*/
const TAMANHO_MAXIMO_IMAGEM = 1024 * 1024
const TIPOS_IMAGEM_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp']

// Confere tipo e tamanho do arquivo antes de usá-lo.
export function validarArquivoDeImagem(arquivo: File): void {
  if (!TIPOS_IMAGEM_PERMITIDOS.includes(arquivo.type)) {
    throw new Error('Escolha uma imagem JPG, PNG ou WebP.')
  }
  if (arquivo.size > TAMANHO_MAXIMO_IMAGEM) {
    throw new Error('A imagem deve ter no máximo 1 MB para caber no armazenamento demonstrativo.')
  }
}

// Lê uma imagem para exibição e armazenamento local.
export function lerImagemComoDataUrl(arquivo: File): Promise<string> {
  validarArquivoDeImagem(arquivo)

  return new Promise((resolve, reject) => {
    const leitor = new FileReader()
    leitor.addEventListener('load', () => {
      if (typeof leitor.result === 'string') {
        resolve(leitor.result)
      } else {
        reject(new Error('Não foi possível ler o arquivo de imagem selecionado.'))
      }
    })
    leitor.addEventListener('error', () => {
      reject(new Error('Ocorreu um erro ao ler o arquivo de imagem.'))
    })
    leitor.readAsDataURL(arquivo)
  })
}
