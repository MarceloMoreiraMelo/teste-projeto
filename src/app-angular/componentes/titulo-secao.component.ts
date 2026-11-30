/* Padroniza títulos e descrições das páginas. */
import { Component, Input } from '@angular/core'

@Component({
  selector: 'ce-titulo-secao',
  template: `
    @if (nivel === 'pagina') {
      <h1 class="titulo">{{ titulo }}</h1>
    } @else {
      <h2 class="titulo">{{ titulo }}</h2>
    }
    @if (descricao) {
      <p class="descricao">{{ descricao }}</p>
    }
  `,
  styleUrl: '../../components/common/TituloSecao.css',
})
export class TituloSecaoComponent {
  @Input({ required: true }) titulo = ''
  @Input() descricao = ''
  @Input() nivel: 'pagina' | 'secao' = 'secao'
}
