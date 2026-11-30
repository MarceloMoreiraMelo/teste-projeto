/* Indica que uma consulta assíncrona ainda está em andamento. */
import { Component, Input } from '@angular/core'

@Component({
  selector: 'ce-carregando',
  template: `<p class="carregando" role="status">{{ texto }}</p>`,
  styleUrl: '../../components/common/Carregando.css',
})
export class CarregandoComponent {
  @Input() texto = 'Carregando...'
}
