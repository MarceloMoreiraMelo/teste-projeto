/*
  Lista clientes com atendimento confirmado ou concluído com o profissional.
*/
import {
  ChangeDetectorRef,
  Component,
  inject,
  type OnInit,
} from '@angular/core'
import { Router } from '@angular/router'
import { listarClientesVinculados, type ClienteVinculado } from '../../../services/servicoClientesProfissional.ts'
import { EstadoAutenticacaoService } from '../../servicos/estado-autenticacao.service'
import { AvisoComponent } from '../../componentes/aviso.component'
import { BotaoComponent } from '../../componentes/botao.component'
import { CartaoComponent } from '../../componentes/cartao.component'
import { TituloSecaoComponent } from '../../componentes/titulo-secao.component'

@Component({
  selector: 'ce-pagina-clientes-profissional',
  imports: [AvisoComponent, BotaoComponent, CartaoComponent, TituloSecaoComponent],
  template: `
    <main class="pagina">
      <header class="cabecalho">
        <ce-titulo-secao
          titulo="Clientes vinculados aos atendimentos"
          descricao="A lista inclui clientes com atendimento confirmado ou concluído com você."
          nivel="pagina"
        />
        <ce-botao variante="secundario" (click)="voltar()">Voltar</ce-botao>
      </header>
      @if (erro) {
        <ce-aviso [texto]="erro" tom="erro" />
      }
      @if (carregando) {
        <p role="status">Consultando clientes...</p>
      }
      @if (!carregando) {
        <ce-cartao titulo="Clientes com vínculo de atendimento">
          @if (clientes.length > 0) {
            <div class="lista">
              @for (cliente of clientes; track cliente.clienteId) {
                <article class="linha">
                  <strong>{{ cliente.nome }}</strong>
                  <span>Último procedimento: {{ cliente.ultimoProcedimento }}</span>
                  <span>Atendimento de referência: {{ dataEHora(cliente.ultimoAtendimento) }}</span>
                  <span>
                    {{ cliente.totalAtendimentos }}
                    {{ cliente.totalAtendimentos === 1 ? 'atendimento' : 'atendimentos' }}
                  </span>
                  @if (cliente.anamneseCompartilhada) {
                    <ce-botao
                      variante="secundario"
                      tamanho="pequeno"
                      (click)="consultarAnamnese(cliente.clienteId)"
                    >
                      Consultar anamnese autorizada
                    </ce-botao>
                  } @else {
                    <span>O cliente não autorizou o compartilhamento da anamnese.</span>
                  }
                </article>
              }
            </div>
          } @else {
            <h3>Nenhum cliente vinculado</h3>
            <p>Clientes com atendimento confirmado ou concluído aparecerão nesta lista.</p>
          }
          <p class="nota">
            Esta tela mostra somente informações necessárias para identificar o vínculo de
            atendimento. Dados de saúde não são exibidos.
          </p>
        </ce-cartao>
      }
    </main>
  `,
  styleUrl: '../../../pages/agenda/PaginaClientesProfissional.css',
})
export class PaginaClientesProfissionalComponent implements OnInit {
  private readonly auth = inject(EstadoAutenticacaoService)
  private readonly router = inject(Router)
  private readonly detectarMudancas = inject(ChangeDetectorRef)
  clientes: ClienteVinculado[] = []
  carregando = true
  erro: string | null = null

  ngOnInit(): void {
    void this.carregar()
  }

  // Consulta os vínculos usando a sessão do profissional atual.
  async carregar(): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario) return

    try {
      this.clientes = await listarClientesVinculados(usuario)
    } catch (falha: unknown) {
      this.erro = falha instanceof Error
        ? falha.message
        : 'Não foi possível consultar os clientes.'
    } finally {
      this.carregando = false
      this.detectarMudancas.markForCheck()
    }
  }

  dataEHora(inicio: string): string {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'full',
      timeStyle: 'short',
      hourCycle: 'h23',
    }).format(new Date(inicio))
  }

  consultarAnamnese(clienteId: string): void {
    void this.router.navigate([
      '/profissional/clientes',
      encodeURIComponent(clienteId),
      'anamnese',
    ])
  }

  voltar(): void {
    void this.router.navigateByUrl('/profissional')
  }
}
