/*
  moeda.ts
  Converte reais e centavos para evitar erros de arredondamento.
*/
const formatadorReal = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

// Exibe centavos como reais no padrão brasileiro.
export function formatarPreco(precoCentavos: number): string {
  return formatadorReal.format(precoCentavos / 100)
}

// Converte o preço digitado em centavos inteiros.
export function reaisParaCentavos(valor: string): number {
  const numero = Number(valor.replace(',', '.'))

  if (!Number.isFinite(numero)) {
    throw new Error('Informe um preço válido.')
  }

  return Math.round(numero * 100)
}
