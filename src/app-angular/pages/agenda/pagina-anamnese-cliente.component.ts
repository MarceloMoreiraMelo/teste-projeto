/*
  Exibe a anamnese autorizada para o profissional somente para leitura.
*/
import {
  ChangeDetectorRef,
  Component,
  inject,
  type OnInit,
} from '@angular/core'
import { ActivatedRoute, Router } from '@angular/router'
import type { AnamneseProfissional } from '../../../services/servicoAnamnese.ts'
import { obterAnamneseParaProfissional } from '../../../services/servicoAnamnese.ts'
import { EstadoAutenticacaoService } from '../../servicos/estado-autenticacao.service'
import { AvisoComponent } from '../../componentes/aviso.component'
import { BotaoComponent } from '../../componentes/botao.component'
import { CartaoComponent } from '../../componentes/cartao.component'
import { TituloSecaoComponent } from '../../componentes/titulo-secao.component'

const rotulos: Record<string, string> = {
  possuiRestricao: 'Possui restrição de saúde',
  restricaoDeSaude: 'Restrição de saúde',
  descricaoRestricao: 'Descrição da restrição',
  alergiasConhecidas: 'Possui alergias conhecidas',
  descricaoAlergias: 'Descrição das alergias',
}

@Component({
  selector: 'ce-pagina-anamnese-cliente',
  imports: [AvisoComponent, BotaoComponent, CartaoComponent, TituloSecaoComponent],
  template: `
    <main class="pagina">
      <header class="cabecalho">
        <ce-titulo-secao
          titulo="Anamnese do cliente"
          [descricao]="dados ? 'Ficha de ' + dados.clienteNome + '. Consulta somente para leitura.' : 'Consulta protegida por vínculo e autorização do cliente.'"
          nivel="pagina"
        />
        <ce-botao variante="secundario" (click)="voltar()">Voltar aos clientes</ce-botao>
      </header>

      <ce-aviso texto="Informações de saúde são sensíveis. Consulte somente para preparar um atendimento autorizado e não compartilhe os dados fora da clínica." />
      @if (erro) {
        <ce-aviso [texto]="erro" tom="erro" />
      }
      @if (carregando) {
        <p role="status">Verificando autorização e carregando anamnese...</p>
      }
      @if (!carregando && !erro && !dados) {
        <ce-cartao titulo="Anamnese indisponível">
          <p>A ficha só pode ser consultada quando há atendimento confirmado ou concluído e autorização do cliente.</p>
        </ce-cartao>
      }
      @if (dados) {
        @if (dados.anamnese.necessitaAutorizacaoMedica && !dados.anamnese.autorizacaoMedicaConfirmada) {
          <ce-aviso texto="A ficha informa uma restrição de saúde sem confirmação de autorização médica. Verifique a situação antes de realizar o procedimento." />
        }
        <ce-cartao titulo="Informações declaradas pelo cliente">
          @if (respostas.length > 0) {
            <dl class="respostas">
              @for (resposta of respostas; track resposta[0]) {
                <div class="resposta">
                  <dt>{{ rotulo(resposta[0]) }}</dt>
                  <dd>{{ formatarResposta(resposta[1]) }}</dd>
                </div>
              }
              @if (dados.anamnese.necessitaAutorizacaoMedica) {
                <div class="resposta">
                  <dt>Autorização médica confirmada pelo cliente</dt>
                  <dd>{{ dados.anamnese.autorizacaoMedicaConfirmada ? 'Sim' : 'Não' }}</dd>
                </div>
              }
            </dl>
          } @else {
            <h3>Ficha sem respostas</h3>
            <p>O cliente autorizou o acesso, mas ainda não preencheu as respostas da anamnese.</p>
          }
        </ce-cartao>
        <p class="nota">
          Esta ficha é uma declaração demonstrativa do cliente e não substitui avaliação profissional ou documentação médica.
        </p>
      }
    </main>
  `,
  styleUrl: '../../../pages/agenda/PaginaAnamneseCliente.css',
})
export class PaginaAnamneseClienteComponent implements OnInit {
  private readonly auth = inject(EstadoAutenticacaoService)
  private readonly rota = inject(ActivatedRoute)
  private readonly router = inject(Router)
  private readonly detectarMudancas = inject(ChangeDetectorRef)
  dados: AnamneseProfissional | null = null
  carregando = true
  erro: string | null = null

  get respostas(): [string, string | boolean][] {
    return this.dados ? Object.entries(this.dados.anamnese.respostas) : []
  }

  ngOnInit(): void {
    void this.carregar()
  }

  // O serviço valida o vínculo e o consentimento antes de devolver os dados.
  async carregar(): Promise<void> {
    const usuario = this.auth.usuario()
    const clienteId = this.rota.snapshot.paramMap.get('clienteId') ?? ''
    try {
      if (!usuario || !clienteId) {
        throw new Error('Não foi possível identificar o cliente.')
      }
      this.dados = await obterAnamneseParaProfissional(usuario, clienteId)
    } catch (falha: unknown) {
      this.erro = falha instanceof Error
        ? falha.message
        : 'Não foi possível consultar a anamnese.'
    } finally {
      this.carregando = false
      this.detectarMudancas.markForCheck()
    }
  }

  rotulo(chave: string): string {
    return rotulos[chave] ??
      chave.replaceAll(/([A-Z])/g, ' $1').replace(/^./, (letra) => letra.toLocaleUpperCase('pt-BR'))
  }

  formatarResposta(valor: string | boolean): string {
    if (typeof valor === 'boolean') return valor ? 'Sim' : 'Não'
    return valor.trim() || 'Não informado'
  }

  voltar(): void {
    void this.router.navigateByUrl('/profissional/clientes')
  }
}
