/*
  Permite à administração cadastrar e manter os profissionais da clínica.
*/
import { ChangeDetectorRef, Component, inject } from '@angular/core'
import { FormsModule, type NgForm } from '@angular/forms'
import { Router } from '@angular/router'
import type { Profissional } from '../../../models/Usuario.ts'
import {
  alterarStatusProfissional,
  listarProfissionaisGestao,
  salvarProfissional,
} from '../../../services/servicoProfissionais.ts'
import { AvisoComponent } from '../../componentes/aviso.component'
import { BotaoComponent } from '../../componentes/botao.component'
import { CampoTextoComponent } from '../../componentes/campo-texto.component'
import { CartaoComponent } from '../../componentes/cartao.component'
import { TituloSecaoComponent } from '../../componentes/titulo-secao.component'
import { EstadoAutenticacaoService } from '../../servicos/estado-autenticacao.service'

const formularioVazio = {
  id: '',
  nome: '',
  email: '',
  telefone: '',
  especialidade: '',
}

@Component({
  selector: 'ce-pagina-profissionais',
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
          titulo="Gestão de profissionais"
          descricao="Cadastre, atualize e inative profissionais sem apagar o histórico da clínica."
          nivel="pagina"
        />
        <ce-botao variante="secundario" (click)="voltar()">Voltar</ce-botao>
      </header>
      @if (erro) {
        <ce-aviso [texto]="erro" tom="erro" />
      }
      @if (mensagem) {
        <ce-aviso [texto]="mensagem" tom="sucesso" />
      }
      @if (carregando) {
        <p role="status">Carregando profissionais...</p>
      } @else {
        <div class="conteudo">
          <ce-cartao [titulo]="formulario.id ? 'Editar profissional' : 'Cadastrar profissional'">
            <form #form="ngForm" class="formulario" (ngSubmit)="salvar(form)">
              <ce-campo-texto
                id="nome-profissional"
                rotulo="Nome"
                autoComplete="name"
                [required]="true"
                [maxLength]="100"
                [(ngModel)]="formulario.nome"
                name="nome"
              />
              <ce-campo-texto
                id="email-profissional"
                rotulo="E-mail de acesso"
                type="email"
                autoComplete="email"
                [required]="true"
                [maxLength]="254"
                [(ngModel)]="formulario.email"
                name="email"
              />
              <ce-campo-texto
                id="telefone-profissional"
                rotulo="Telefone (opcional)"
                type="tel"
                autoComplete="tel"
                [maxLength]="30"
                [(ngModel)]="formulario.telefone"
                name="telefone"
              />
              <ce-campo-texto
                id="especialidade-profissional"
                rotulo="Especialidade"
                [required]="true"
                [maxLength]="100"
                [(ngModel)]="formulario.especialidade"
                name="especialidade"
              />
              <div class="acoes">
                <ce-botao type="submit" [disabled]="form.invalid || salvando">
                  {{ salvando ? 'Salvando...' : 'Salvar profissional' }}
                </ce-botao>
                @if (formulario.id) {
                  <ce-botao variante="secundario" (click)="limparFormulario()">
                    Cancelar edição
                  </ce-botao>
                }
              </div>
            </form>
            <p class="nota">
              Contas fictícias usam a senha demonstrativa compartilhada na tela de acesso.
              Não cadastre senhas reais.
            </p>
          </ce-cartao>

          <ce-cartao titulo="Profissionais cadastrados">
            @if (profissionais.length) {
              <div class="lista">
                @for (profissional of profissionais; track profissional.id) {
                  <article class="linha">
                    <div class="detalhes">
                      <strong>{{ profissional.nome }}</strong>
                      <span>{{ profissional.especialidade }}</span>
                      <span>{{ profissional.email }}</span>
                      @if (profissional.telefone) {
                        <span>{{ profissional.telefone }}</span>
                      }
                      <span>{{ profissional.ativo ? 'Ativo' : 'Inativo' }}</span>
                    </div>
                    <div class="acoes">
                      <ce-botao tamanho="pequeno" variante="secundario" (click)="editar(profissional)">
                        Editar
                      </ce-botao>
                      <ce-botao tamanho="pequeno" variante="secundario" (click)="alterarStatus(profissional)">
                        {{ profissional.ativo ? 'Inativar' : 'Reativar' }}
                      </ce-botao>
                    </div>
                  </article>
                }
              </div>
            } @else {
              <p>Nenhum profissional cadastrado. Use o formulário para incluir o primeiro.</p>
            }
          </ce-cartao>
        </div>
      }
    </main>
  `,
  styleUrl: '../../../pages/gestao/PaginaProfissionais.css',
})
export class PaginaProfissionaisComponent {
  private readonly auth = inject(EstadoAutenticacaoService)
  private readonly router = inject(Router)
  private readonly detectarMudancas = inject(ChangeDetectorRef)

  profissionais: Profissional[] = []
  formulario = { ...formularioVazio }
  carregando = true
  salvando = false
  erro: string | null = null
  mensagem: string | null = null

  constructor() {
    void this.carregar()
  }

  private async carregar(): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario) return
    this.erro = null
    try {
      this.profissionais = await listarProfissionaisGestao(usuario)
    } catch (falha: unknown) {
      this.erro = falha instanceof Error
        ? falha.message
        : 'Não foi possível gerenciar os profissionais.'
    } finally {
      this.carregando = false
      this.detectarMudancas.markForCheck()
    }
  }

  async salvar(form: NgForm): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario || form.invalid) return
    this.salvando = true
    this.erro = null
    this.mensagem = null
    try {
      await salvarProfissional(usuario, this.formulario)
      this.limparFormulario()
      this.mensagem = 'Profissional salvo com sucesso.'
      await this.carregar()
    } catch (falha: unknown) {
      this.erro = falha instanceof Error
        ? falha.message
        : 'Não foi possível gerenciar os profissionais.'
    } finally {
      this.salvando = false
      this.detectarMudancas.markForCheck()
    }
  }

  editar(profissional: Profissional): void {
    this.formulario = {
      id: profissional.id,
      nome: profissional.nome,
      email: profissional.email,
      telefone: profissional.telefone ?? '',
      especialidade: profissional.especialidade,
    }
    this.erro = null
    this.mensagem = null
  }

  async alterarStatus(profissional: Profissional): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario) return
    const acao = profissional.ativo ? 'inativar' : 'reativar'
    if (!window.confirm(`Deseja ${acao} ${profissional.nome}? Os registros existentes serão preservados.`)) return

    this.erro = null
    this.mensagem = null
    try {
      await alterarStatusProfissional(usuario, profissional.id, !profissional.ativo)
      this.mensagem = `${profissional.nome} foi ${profissional.ativo ? 'inativado' : 'reativado'}.`
      await this.carregar()
    } catch (falha: unknown) {
      this.erro = falha instanceof Error
        ? falha.message
        : 'Não foi possível atualizar o profissional.'
    }
    this.detectarMudancas.markForCheck()
  }

  limparFormulario(): void {
    this.formulario = { ...formularioVazio }
  }

  voltar(): void {
    void this.router.navigateByUrl('/administrador')
  }
}
