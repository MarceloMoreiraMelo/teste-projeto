/* Agrupa o conteúdo em um painel visual padronizado. */
import { Component, Input } from '@angular/core'

@Component({
  selector: 'ce-cartao',
  template: `
    <section class="cartao">
      @if (titulo) {
        <h2 class="titulo">{{ titulo }}</h2>
      }
      <ng-content />
    </section>
  `,
  styleUrl: '../../components/common/Cartao.css',
})
export class CartaoComponent {
  @Input() titulo = ''
}
