/*
  Botão reutilizável do Angular.
  Mantém o mesmo estilo visual dos botões que já existiam no projeto.
*/
import { Component, Input } from '@angular/core'
import { NgClass } from '@angular/common'

@Component({
  selector: 'ce-botao',
  imports: [NgClass],
  template: `
    <button
      [type]="type"
      [disabled]="disabled"
      [attr.aria-pressed]="ariaPressed"
      [ngClass]="classes"
    >
      <ng-content />
    </button>
  `,
  styleUrl: '../../components/common/Botao.css',
})
export class BotaoComponent {
  @Input() type: 'button' | 'submit' | 'reset' = 'button'
  @Input() variante: 'primario' | 'secundario' = 'primario'
  @Input() larguraTotal = false
  @Input() tamanho: 'normal' | 'pequeno' = 'normal'
  @Input() disabled = false
  @Input('aria-pressed') ariaPressed: boolean | null = null

  // Monta as classes de estilo conforme as opções recebidas pela tela.
  get classes(): string[] {
    return [
      'botao',
      this.variante,
      this.larguraTotal ? 'larguraTotal' : '',
      this.tamanho === 'pequeno' ? 'pequeno' : '',
    ].filter(Boolean)
  }
}
