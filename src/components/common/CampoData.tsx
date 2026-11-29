import { useRef, type ChangeEvent } from 'react'
import { Botao } from './Botao.tsx'
import estilosCampo from './Campo.module.css'
import estilos from './CampoData.module.css'
import { converterDataBrasileiraParaISO, formatarDataBrasileira, mascararDataBrasileira } from '../../utils/data.ts'

type PropriedadesCampoData = {
  id: string
  rotulo: string
  value: string
  onChange: (valor: string) => void
  required?: boolean
  dica?: string
  min?: string
  max?: string
}

export function CampoData({
  id,
  rotulo,
  value,
  onChange,
  required = false,
  dica = 'Formato: DD/MM/AAAA',
  min,
  max,
}: PropriedadesCampoData) {
  const seletorData = useRef<HTMLInputElement>(null)

  function alterar(evento: ChangeEvent<HTMLInputElement>) {
    onChange(mascararDataBrasileira(evento.target.value))
  }

  function abrirSeletor() {
    const seletor = seletorData.current
    if (!seletor) return

    seletor.value = converterDataBrasileiraParaISO(value) ?? ''
    if (typeof seletor.showPicker === 'function') {
      seletor.showPicker()
      return
    }

    seletor.focus()
    seletor.click()
  }

  return (
    <div className={estilosCampo.campo}>
      <label className={estilosCampo.rotulo} htmlFor={id}>{rotulo}</label>
      <div className={estilos.linhaData}>
        <input
          id={id}
          className={estilosCampo.entrada}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="DD/MM/AAAA"
          maxLength={10}
          pattern="\d{2}/\d{2}/\d{4}"
          title="Digite uma data válida no formato DD/MM/AAAA."
          required={required}
          value={value}
          onChange={alterar}
        />
        <Botao
          variante="secundario"
          className={estilos.botaoData}
          aria-label={`Escolher data para ${rotulo}`}
          onClick={abrirSeletor}
        >
          Escolher data
        </Botao>
        <input
          ref={seletorData}
          className={estilos.seletorNativo}
          type="date"
          aria-hidden="true"
          tabIndex={-1}
          min={min}
          max={max}
          onChange={(evento) => {
            if (evento.target.value) onChange(formatarDataBrasileira(evento.target.value))
          }}
        />
      </div>
      {dica ? <p className={estilosCampo.dica}>{dica}</p> : null}
    </div>
  )
}
