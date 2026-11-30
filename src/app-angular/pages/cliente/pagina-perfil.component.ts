/*
  Formulário para consultar e atualizar os dados demonstrativos do cliente.
*/
import { ChangeDetectorRef, Component, inject } from '@angular/core'
import { FormsModule, type NgForm } from '@angular/forms'
import { Router } from '@angular/router'
import { EstadoAutenticacaoService } from '../../servicos/estado-autenticacao.service'
import { AvisoComponent } from '../../componentes/aviso.component'
import { BotaoComponent } from '../../componentes/botao.component'
import { CampoTextoComponent } from '../../componentes/campo-texto.component'
import { CartaoComponent } from '../../componentes/cartao.component'
import { TituloSecaoComponent } from '../../componentes/titulo-secao.component'

@Component({
  selector: 'ce-pagina-perfil',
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
          titulo="Meu perfil"
          descricao="Atualize seus dados demonstrativos."
          nivel="pagina"
        />
        <ce-botao variante="secundario" (click)="voltar()">Voltar</ce-botao>
      </header>

      <ce-cartao>
        @if (erro) {
          <ce-aviso [texto]="erro" tom="erro" />
        }
        @if (mensagem) {
          <ce-aviso [texto]="mensagem" tom="sucesso" />
        }
        <form #form="ngForm" class="formulario" (ngSubmit)="salvar(form)">
          <ce-campo-texto
            id="nome-perfil"
            rotulo="Nome"
            [required]="true"
            [(ngModel)]="nome"
            name="nome"
          />
          <div class="campo">
            <label class="rotulo" for="email-perfil">E-mail</label>
            <input
              id="email-perfil"
              class="entrada"
              type="email"
              [value]="auth.usuario()?.email ?? ''"
              disabled
            />
          </div>
          <ce-campo-texto
            id="telefone-perfil"
            rotulo="Telefone"
            type="tel"
            [required]="true"
            [(ngModel)]="telefone"
            name="telefone"
          />
          <ce-botao type="submit" [disabled]="form.invalid || salvando">
            {{ salvando ? 'Salvando...' : 'Salvar alterações' }}
          </ce-botao>
        </form>
      </ce-cartao>
    </main>
  `,
  styleUrl: '../../../pages/cliente/PaginaPerfil.css',
})
export class PaginaPerfilComponent {
  readonly auth = inject(EstadoAutenticacaoService)
  nome = this.auth.usuario()?.nome ?? ''
  telefone = this.auth.usuario()?.telefone ?? ''
  erro: string | null = null
  mensagem: string | null = null
  salvando = false
  private readonly router = inject(Router)
  private readonly detectarMudancas = inject(ChangeDetectorRef)

  // Valida os campos e salva pelo serviço de autenticação.
  async salvar(form: NgForm): Promise<void> {
    if (form.invalid) return

    this.erro = null
    this.mensagem = null
    this.salvando = true
    try {
      await this.auth.atualizarPerfil({ nome: this.nome, telefone: this.telefone })
      this.mensagem = 'Perfil atualizado.'
    } catch (falha: unknown) {
      this.erro = falha instanceof Error
        ? falha.message
        : 'Não foi possível atualizar o perfil.'
    } finally {
      this.salvando = false
      this.detectarMudancas.markForCheck()
    }
  }

  voltar(): void {
    void this.router.navigateByUrl('/cliente')
  }
}
