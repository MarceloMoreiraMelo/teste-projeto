/*
  Campo de data brasileira com digitação e seletor de calendário.
*/
import { Component, ElementRef, forwardRef, Input, ViewChild } from '@angular/core'
import {
  FormsModule,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  type AbstractControl,
  type ControlValueAccessor,
  type ValidationErrors,
  type Validator,
} from '@angular/forms'
import {
  converterDataBrasileiraParaISO,
  formatarDataBrasileira,
  mascararDataBrasileira,
} from '../../utils/data.ts'
import { BotaoComponent } from './botao.component'

@Component({
  selector: 'ce-campo-data',
  imports: [FormsModule, BotaoComponent],
  template: `
    <div class="campo">
      <label class="rotulo" [for]="id">{{ rotulo }}</label>
      <div class="linhaData">
        <input
          class="entrada"
          [id]="id"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          placeholder="DD/MM/AAAA"
          maxlength="10"
          pattern="\\d{2}/\\d{2}/\\d{4}"
          title="Digite uma data válida no formato DD/MM/AAAA."
          [required]="required"
          [disabled]="disabled"
          [ngModel]="value"
          [ngModelOptions]="{ standalone: true }"
          (ngModelChange)="atualizarTexto($event)"
          (blur)="marcarTocado()"
        />
        <ce-botao
          variante="secundario"
          class="botaoDataHost"
          [attr.aria-label]="'Escolher data para ' + rotulo"
          [disabled]="disabled"
          (click)="abrirCalendario()"
        >
          Escolher data
        </ce-botao>
        <input
          #seletorData
          class="seletorNativo"
          type="date"
          aria-hidden="true"
          tabindex="-1"
          [min]="min"
          [max]="max"
          [disabled]="disabled"
          (change)="selecionarData($event)"
        />
      </div>
      @if (dica) {
        <p class="dica">{{ dica }}</p>
      }
    </div>
  `,
  styles: `
    .linhaData {
      position: relative;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      width: 100%;
    }

    .linhaData > .entrada {
      flex: 1 1 auto;
    }

    .botaoDataHost {
      flex: 0 0 auto;
      white-space: nowrap;
    }

    .seletorNativo {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    @media (max-width: 360px) {
      .linhaData {
        align-items: stretch;
        flex-direction: column;
      }

      .botaoDataHost {
        width: 100%;
      }
    }
  `,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CampoDataComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => CampoDataComponent),
      multi: true,
    },
  ],
})
export class CampoDataComponent implements ControlValueAccessor, Validator {
  @ViewChild('seletorData') private seletorData?: ElementRef<HTMLInputElement>
  @Input({ required: true }) id = ''
  @Input({ required: true }) rotulo = ''
  @Input() dica = 'Formato: DD/MM/AAAA'
  @Input() min = ''
  @Input() max = ''

  private obrigatorio = false
  @Input()
  get required(): boolean {
    return this.obrigatorio
  }
  set required(valor: boolean) {
    this.obrigatorio = valor
    this.atualizarValidacao()
  }

  value = ''
  disabled = false
  private alterarValor: (valor: string) => void = () => {}
  private marcarComoTocado: () => void = () => {}
  private atualizarValidacao: () => void = () => {}

  writeValue(valor: string | null): void {
    this.value = valor ?? ''
  }

  registerOnChange(funcao: (valor: string) => void): void {
    this.alterarValor = funcao
  }

  registerOnTouched(funcao: () => void): void {
    this.marcarComoTocado = funcao
  }

  setDisabledState(desabilitado: boolean): void {
    this.disabled = desabilitado
  }

  registerOnValidatorChange(funcao: () => void): void {
    this.atualizarValidacao = funcao
  }

  validate(controle: AbstractControl): ValidationErrors | null {
    const texto = typeof controle.value === 'string' ? controle.value : ''
    if (this.required && !texto) return { required: true }
    if (texto && !converterDataBrasileiraParaISO(texto)) return { data: true }
    return null
  }

  atualizarTexto(valor: string): void {
    this.atualizarValor(mascararDataBrasileira(valor))
  }

  abrirCalendario(): void {
    const seletor = this.seletorData?.nativeElement
    if (!seletor) return

    seletor.value = converterDataBrasileiraParaISO(this.value) ?? ''
    if (typeof seletor.showPicker === 'function') {
      seletor.showPicker()
      return
    }

    seletor.focus()
    seletor.click()
  }

  selecionarData(evento: Event): void {
    const valor = (evento.target as HTMLInputElement).value
    if (valor) this.atualizarValor(formatarDataBrasileira(valor))
  }

  marcarTocado(): void {
    this.marcarComoTocado()
  }

  private atualizarValor(valor: string): void {
    this.value = valor
    this.alterarValor(valor)
    this.atualizarValidacao()
  }
}
