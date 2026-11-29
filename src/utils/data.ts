/*
  data.ts
  Converte e valida datas brasileiras e formato interno ISO.
*/
export function mascararDataBrasileira(valor: string): string {
  const digitos = valor.replace(/\D/g, '').slice(0, 8)

  if (digitos.length <= 2) return digitos
  if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`
}

// Valida a data brasileira e converte para ISO.
export function converterDataBrasileiraParaISO(valor: string): string | null {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor)
  if (!partes) return null

  const [, diaTexto, mesTexto, anoTexto] = partes
  const dia = Number(diaTexto)
  const mes = Number(mesTexto)
  const ano = Number(anoTexto)
  const data = new Date(0)
  data.setFullYear(ano, mes - 1, dia)
  data.setHours(0, 0, 0, 0)

  if (
    data.getFullYear() !== ano ||
    data.getMonth() !== mes - 1 ||
    data.getDate() !== dia
  ) {
    return null
  }

  return `${anoTexto}-${mesTexto}-${diaTexto}`
}

// Converte uma data ISO para dia, mês e ano.
export function formatarDataBrasileira(dataISO: string): string {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dataISO)
  if (!partes) return ''
  return `${partes[3]}/${partes[2]}/${partes[1]}`
}
