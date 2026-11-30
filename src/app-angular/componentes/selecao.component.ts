/*
  Lista de escolha reutilizável e compatível com formulários Angular.
*/
import { Component, forwardRef, Input } from '@angular/core'
import {
  FormsModule,
  NG_VALUE_ACCESSOR,
  type ControlValueAccessor,
} from '@angular/forms'

export type OpcaoSelecaoAngular = {
  valor: string
  texto: string
}

@Component({
  selector: 'ce-selecao',
  imports: [FormsModule],
  template: `
    <div class="campo">
      <label class="rotulo" [for]="id">{{ rotulo }}</label>
      <select
        class="entrada"
        [id]="id"
        [disabled]="disabled"
        [ngModel]="value"
        [ngModelOptions]="{ standalone: true }"
        (ngModelChange)="atualizar($event)"
      >
        @for (opcao of opcoes; track opcao.valor) {
          <option [value]="opcao.valor">{{ opcao.texto }}</option>
        }
      </select>
      @if (dica) {
        <p class="dica">{{ dica }}</p>
      }
    </div>
  `,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelecaoComponent),
      multi: true,
    },
  ],
})
export class SelecaoComponent implements ControlValueAccessor {
  @Input({ required: true }) id = ''
  @Input({ required: true }) rotulo = ''
  @Input() opcoes: OpcaoSelecaoAngular[] = []
  @Input() dica = ''

  value = ''
  disabled = false
  private alterarValor: (valor: string) => void = () => {}
  private marcarTocado: () => void = () => {}

  writeValue(valor: string | null): void {
    this.value = valor ?? ''
  }

  registerOnChange(funcao: (valor: string) => void): void {
    this.alterarValor = funcao
  }

  registerOnTouched(funcao: () => void): void {
    this.marcarTocado = funcao
  }

  setDisabledState(desabilitado: boolean): void {
    this.disabled = desabilitado
  }

  atualizar(valor: string): void {
    this.value = valor
    this.alterarValor(valor)
  }

  tocado(): void {
    this.marcarTocado()
  }
}
