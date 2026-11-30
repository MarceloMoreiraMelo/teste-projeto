/*
  Campo de texto reutilizável.
  O ControlValueAccessor permite ligá-lo aos formulários do Angular.
*/
import { Component, forwardRef, Input } from '@angular/core'
import {
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  type AbstractControl,
  type ControlValueAccessor,
  type ValidationErrors,
  type Validator,
} from '@angular/forms'

@Component({
  selector: 'ce-campo-texto',
  template: `
    <div class="campo">
      <label class="rotulo" [for]="id">{{ rotulo }}</label>
      <input
        class="entrada"
        [id]="id"
        [type]="type"
        [attr.autocomplete]="autoComplete"
        [attr.min]="min"
        [attr.max]="max"
        [attr.step]="step"
        [attr.maxlength]="maxLength"
        [required]="required"
        [disabled]="disabled"
        [value]="value"
        (input)="alterar($event)"
        (blur)="tocado()"
      />
    </div>
  `,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CampoTextoComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => CampoTextoComponent),
      multi: true,
    },
  ],
})
export class CampoTextoComponent implements ControlValueAccessor, Validator {
  @Input({ required: true }) id = ''
  @Input({ required: true }) rotulo = ''
  @Input() autoComplete = ''
  @Input() min?: number
  @Input() max?: number
  @Input() step?: number
  @Input() maxLength?: number

  private tipoEntrada = 'text'
  private campoObrigatorio = false

  @Input()
  get type(): string {
    return this.tipoEntrada
  }
  set type(valor: string) {
    this.tipoEntrada = valor
    this.atualizarValidacao()
  }

  @Input()
  get required(): boolean {
    return this.campoObrigatorio
  }
  set required(valor: boolean) {
    this.campoObrigatorio = valor
    this.atualizarValidacao()
  }

  value = ''
  disabled = false

  private alterarValor: (valor: string) => void = () => {}
  private marcarTocado: () => void = () => {}
  private atualizarValidacao: () => void = () => {}

  // Recebe um valor externo, como o valor inicial do formulário.
  writeValue(valor: string | null): void {
    this.value = valor ?? ''
  }

  // Guarda a função que avisa o formulário quando o texto muda.
  registerOnChange(funcao: (valor: string) => void): void {
    this.alterarValor = funcao
  }

  // Guarda a função usada para marcar o campo como visitado.
  registerOnTouched(funcao: () => void): void {
    this.marcarTocado = funcao
  }

  // Mantém o campo sincronizado com o estado habilitado do formulário.
  setDisabledState(desabilitado: boolean): void {
    this.disabled = desabilitado
  }

  // Aplica as mesmas regras de obrigatoriedade e e-mail do formulário original.
  validate(controle: AbstractControl): ValidationErrors | null {
    const texto = typeof controle.value === 'string' ? controle.value.trim() : ''

    if (this.required && !texto) {
      return { required: true }
    }

    if (this.type === 'email' && texto && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)) {
      return { email: true }
    }

    return null
  }

  registerOnValidatorChange(funcao: () => void): void {
    this.atualizarValidacao = funcao
  }

  // Atualiza o valor e avisa o formulário sobre a mudança.
  atualizar(valor: string): void {
    this.value = valor
    this.alterarValor(valor)
  }

  alterar(evento: Event): void {
    this.atualizar((evento.target as HTMLInputElement).value)
  }

  // Informa ao formulário que a pessoa saiu do campo.
  tocado(): void {
    this.marcarTocado()
  }
}
