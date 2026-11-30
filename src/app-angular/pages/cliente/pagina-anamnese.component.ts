/*
  Permite que o cliente atualize a ficha demonstrativa e as autorizações.
*/
import {
  ChangeDetectorRef,
  Component,
  inject,
  type OnInit,
} from '@angular/core'
import { FormsModule, type NgForm } from '@angular/forms'
import { Router } from '@angular/router'
import type { Anamnese } from '../../../models/Anamnese.ts'
import {
  obterAnamnese,
  salvarAnamnese,
} from '../../../services/servicoAnamnese.ts'
import { EstadoAutenticacaoService } from '../../servicos/estado-autenticacao.service'
import { AvisoComponent } from '../../componentes/aviso.component'
import { BotaoComponent } from '../../componentes/botao.component'
import { CampoTextoComponent } from '../../componentes/campo-texto.component'
import { CartaoComponent } from '../../componentes/cartao.component'
import { TituloSecaoComponent } from '../../componentes/titulo-secao.component'

@Component({
  selector: 'ce-pagina-anamnese',
  imports: [
    FormsModule,
    AvisoComponent,
    BotaoComponent,
    CampoTextoComponent,
    CartaoComponent,
    TituloSecaoComponent,
  ],
  template: `
    <main class="pagina">
      <header class="cabecalho">
        <ce-titulo-secao
          titulo="Anamnese digital"
          descricao="Informe apenas dados fictícios nesta demonstração."
          nivel="pagina"
        />
        <ce-botao variante="secundario" (click)="voltar()">Voltar</ce-botao>
      </header>

      @if (carregando) {
        <p role="status">Carregando anamnese...</p>
      }
      @if (erro) {
        <ce-aviso [texto]="erro" tom="erro" />
      }
      @if (mensagem) {
        <ce-aviso [texto]="mensagem" tom="sucesso" />
      }
      @if (anamnese?.necessitaAutorizacaoMedica && !anamnese?.autorizacaoMedicaConfirmada) {
        <ce-aviso texto="Há uma restrição informada. É necessária autorização médica antes do procedimento." />
      }

      @if (!carregando) {
        <ce-cartao titulo="Informações de saúde">
          <form #form="ngForm" class="formulario" (ngSubmit)="salvar(form)">
            <label class="opcao">
              <input
                type="checkbox"
                [(ngModel)]="possuiRestricao"
                name="possuiRestricao"
                (ngModelChange)="alterarRestricao($event)"
              />
              Tenho uma restrição de saúde que pode afetar o procedimento.
            </label>

            @if (possuiRestricao) {
              <ce-campo-texto
                id="descricao-restricao"
                rotulo="Descreva a restrição"
                [required]="true"
                [(ngModel)]="descricaoRestricao"
                name="descricaoRestricao"
              />
              <label class="opcao">
                <input
                  type="checkbox"
                  [(ngModel)]="autorizacao"
                  name="autorizacaoMedica"
                />
                Confirmo que tenho autorização médica prévia para realizar o procedimento.
              </label>
              <ce-aviso texto="Esta confirmação é apenas demonstrativa; não substitui a verificação de documentos pela clínica." />
            }

            <label class="opcao">
              <input
                type="checkbox"
                [(ngModel)]="alergiasConhecidas"
                name="alergiasConhecidas"
              />
              Tenho alergias conhecidas.
            </label>
            @if (alergiasConhecidas) {
              <ce-campo-texto
                id="descricao-alergias"
                rotulo="Descreva as alergias"
                [required]="true"
                [(ngModel)]="descricaoAlergias"
                name="descricaoAlergias"
              />
            }

            <label class="opcao">
              <input
                type="checkbox"
                [(ngModel)]="autorizacaoCompartilhamento"
                name="autorizacaoCompartilhamento"
              />
              Autorizo o profissional responsável por meus atendimentos a consultar esta
              anamnese. Posso retirar esta autorização a qualquer momento.
            </label>

            @if (possuiRestricao && !autorizacao) {
              <ce-aviso texto="O agendamento de procedimentos ficará indisponível até confirmar a autorização médica." />
            }

            <ce-botao type="submit" [disabled]="form.invalid || salvando">
              {{ salvando ? 'Salvando...' : anamnese ? 'Atualizar anamnese' : 'Salvar anamnese' }}
            </ce-botao>
          </form>
        </ce-cartao>
      }
    </main>
  `,
  styleUrl: '../../../pages/cliente/PaginaAnamnese.css',
})
export class PaginaAnamneseComponent implements OnInit {
  private readonly auth = inject(EstadoAutenticacaoService)
  private readonly router = inject(Router)
  private readonly detectarMudancas = inject(ChangeDetectorRef)

  anamnese: Anamnese | null = null
  possuiRestricao = false
  descricaoRestricao = ''
  alergiasConhecidas = false
  descricaoAlergias = ''
  autorizacao = false
  autorizacaoCompartilhamento = false
  carregando = true
  salvando = false
  erro: string | null = null
  mensagem: string | null = null

  ngOnInit(): void {
    void this.carregar()
  }

  // Preenche o formulário com a ficha salva para esta conta.
  async carregar(): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario) return

    try {
      const dados = await obterAnamnese(usuario.id)
      this.anamnese = dados
      this.possuiRestricao = dados?.respostas['possuiRestricao'] === true
      this.descricaoRestricao = String(dados?.respostas['descricaoRestricao'] ?? '')
      this.alergiasConhecidas = dados?.respostas['alergiasConhecidas'] === true
      this.descricaoAlergias = String(dados?.respostas['descricaoAlergias'] ?? '')
      this.autorizacao = dados?.autorizacaoMedicaConfirmada === true
      this.autorizacaoCompartilhamento =
        dados?.autorizacaoCompartilhamentoProfissional === true
    } catch (falha: unknown) {
      this.erro = falha instanceof Error
        ? falha.message
        : 'Não foi possível carregar a anamnese.'
    } finally {
      this.carregando = false
      this.detectarMudancas.markForCheck()
    }
  }

  // Salva as respostas e os consentimentos selecionados.
  async salvar(form: NgForm): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario || form.invalid) return

    this.salvando = true
    this.erro = null
    this.mensagem = null
    try {
      this.anamnese = await salvarAnamnese(
        usuario.id,
        {
          possuiRestricao: this.possuiRestricao,
          descricaoRestricao: this.descricaoRestricao.trim(),
          alergiasConhecidas: this.alergiasConhecidas,
          descricaoAlergias: this.descricaoAlergias.trim(),
        },
        this.autorizacao,
        this.autorizacaoCompartilhamento,
      )
      this.mensagem = 'Anamnese salva e atualizada.'
    } catch (falha: unknown) {
      this.erro = falha instanceof Error
        ? falha.message
        : 'Não foi possível salvar a anamnese.'
    } finally {
      this.salvando = false
      this.detectarMudancas.markForCheck()
    }
  }

  alterarRestricao(possuiRestricao: boolean): void {
    this.possuiRestricao = possuiRestricao
    if (!possuiRestricao) this.autorizacao = false
  }

  voltar(): void {
    void this.router.navigateByUrl('/cliente')
  }
}
