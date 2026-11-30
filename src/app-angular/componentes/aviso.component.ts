/* Mostra mensagens de erro, sucesso ou informação. */
import { Component, Input } from '@angular/core'

@Component({
  selector: 'ce-aviso',
  template: `
    <div [class]="'aviso ' + tom" role="status">
      {{ texto }}
    </div>
  `,
  styleUrl: '../../components/common/Aviso.css',
})
export class AvisoComponent {
  @Input({ required: true }) texto = ''
  @Input() tom: 'erro' | 'sucesso' | 'informacao' = 'informacao'
}
