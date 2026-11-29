const formatadorReal = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export function formatarPreco(precoCentavos: number): string {
  return formatadorReal.format(precoCentavos / 100)
}

export function reaisParaCentavos(valor: string): number {
  const numero = Number(valor.replace(',', '.'))

  if (!Number.isFinite(numero)) {
    throw new Error('Informe um preço válido.')
  }

  return Math.round(numero * 100)
}
