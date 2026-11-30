/*
  Tela de acesso demonstrativo e cadastro de clientes.
  As contas e operações são atendidas pelo serviço de autenticação.
*/
import { Component, effect, inject } from '@angular/core'
import { FormsModule, type NgForm } from '@angular/forms'
import { Router } from '@angular/router'
import { SENHA_DEMONSTRACAO } from '../../../config/autenticacaoDemo.ts'
import { REGRAS_NEGOCIO } from '../../../config/regrasNegocio.ts'
import { EstadoAutenticacaoService } from '../../servicos/estado-autenticacao.service'
import { AvisoComponent } from '../../componentes/aviso.component'
import { BotaoComponent } from '../../componentes/botao.component'
import { CampoTextoComponent } from '../../componentes/campo-texto.component'
import { CartaoComponent } from '../../componentes/cartao.component'
import { TituloSecaoComponent } from '../../componentes/titulo-secao.component'
import { rotaDoPerfil } from '../../../utils/rotasPerfil.ts'

@Component({
  selector: 'ce-pagina-entrar',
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
      <section class="painelMarca">
        <p class="marca">Clínica Elegance</p>
        <h1 class="tituloPainel">Cuidado, organização e confiança.</h1>
        <p class="textoPainel">
          Entre em uma conta fictícia para conhecer a navegação de cada perfil.
          Esta versão é apenas demonstrativa e não usa dados reais.
        </p>
      </section>

      <section class="areaFormulario">
        <ce-cartao>
          <ce-titulo-secao
            titulo="Acessar demonstração"
            descricao="Use uma das contas de exemplo ou preencha os campos."
            nivel="secao"
          />

          @if (auth.erroInicializacao()) {
            <ce-aviso [texto]="auth.erroInicializacao()!" tom="erro" />
          }
          @if (erro) {
            <ce-aviso [texto]="erro" tom="erro" />
          }
          @if (mensagem) {
            <ce-aviso [texto]="mensagem" tom="sucesso" />
          }

          <form #form="ngForm" class="formulario" (ngSubmit)="enviarFormulario(form)">
            @if (modoCadastro) {
              <ce-campo-texto
                id="nome"
                rotulo="Nome completo"
                autoComplete="name"
                [required]="true"
                [(ngModel)]="nome"
                name="nome"
              />
              <ce-campo-texto
                id="telefone"
                rotulo="Telefone"
                type="tel"
                autoComplete="tel"
                [required]="true"
                [(ngModel)]="telefone"
                name="telefone"
              />
            }

            <ce-campo-texto
              id="email"
              rotulo="E-mail"
              type="email"
              autoComplete="username"
              [required]="true"
              [(ngModel)]="email"
              name="email"
            />

            @if (!modoCadastro) {
              <ce-campo-texto
                id="senha"
                rotulo="Senha demonstrativa"
                type="password"
                autoComplete="current-password"
                [required]="true"
                [(ngModel)]="senha"
                name="senha"
              />
              <p class="textoAjuda">
                Senha de demonstração: <strong>{{ senhaDemo }}</strong>
              </p>
            } @else {
              <p class="textoAjuda">
                O cadastro é fictício e não solicita nem armazena senha.
              </p>
            }

            <ce-botao
              type="submit"
              [larguraTotal]="true"
              [disabled]="form.invalid || auth.carregando() || processando || !!auth.erroInicializacao()"
            >
              {{ processando ? 'Aguarde...' : modoCadastro ? 'Criar conta' : 'Entrar' }}
            </ce-botao>
          </form>

          <div class="acoesSecundarias">
            <ce-botao
              variante="secundario"
              [larguraTotal]="true"
              (click)="alternarModo()"
            >
              {{ modoCadastro ? 'Já tenho uma conta' : 'Criar conta de cliente' }}
            </ce-botao>
          </div>

          @if (!modoCadastro) {
            <div class="contas" aria-label="Contas fictícias">
              @for (conta of contasDemo; track conta.email) {
                <div class="conta">
                  <p>{{ conta.perfil }}: {{ conta.email }}</p>
                  <ce-botao
                    variante="secundario"
                    tamanho="pequeno"
                    [disabled]="processando"
                    (click)="selecionarConta(conta.email)"
                  >
                    Usar esta conta
                  </ce-botao>
                </div>
              }
            </div>
          }

          <div class="acoesSecundarias">
            <p class="textoAjuda">
              Cancelamentos: antecedência mínima de
              {{ horasCancelamento }} horas.
            </p>
            <ce-botao
              variante="secundario"
              [larguraTotal]="true"
              [disabled]="processando"
              (click)="restaurar()"
            >
              Restaurar dados de demonstração
            </ce-botao>
            <ce-botao
              variante="secundario"
              [larguraTotal]="true"
              (click)="voltarInicio()"
            >
              Voltar ao início
            </ce-botao>
          </div>
        </ce-cartao>
      </section>
    </main>
  `,
  styleUrl: '../../../pages/publico/PaginaEntrar.css',
})
export class PaginaEntrarComponent {
  readonly auth = inject(EstadoAutenticacaoService)
  readonly senhaDemo = SENHA_DEMONSTRACAO
  readonly horasCancelamento = REGRAS_NEGOCIO.antecedenciaCancelamentoHoras
  readonly contasDemo = [
    { perfil: 'Cliente', email: 'ana@clinicaelegance.test' },
    { perfil: 'Profissional', email: 'helena@clinicaelegance.test' },
    { perfil: 'Administrador', email: 'admin@clinicaelegance.test' },
  ]

  email = ''
  senha = ''
  nome = ''
  telefone = ''
  modoCadastro = false
  erro: string | null = null
  mensagem: string | null = null
  processando = false

  private readonly router = inject(Router)

  constructor() {
    // Envia para a área inicial quando a sessão já está ativa.
    effect(() => {
      const usuario = this.auth.usuario()
      if (usuario) {
        void this.router.navigateByUrl(rotaDoPerfil(usuario.perfil), { replaceUrl: true })
      }
    })
  }

  async enviarFormulario(form: NgForm): Promise<void> {
    if (form.invalid) {
      return
    }

    this.erro = null
    this.mensagem = null
    this.processando = true

    try {
      if (this.modoCadastro) {
        await this.auth.registrarCliente({
          nome: this.nome,
          email: this.email,
          telefone: this.telefone,
        })
        await this.router.navigateByUrl('/cliente', { replaceUrl: true })
        return
      }

      const usuario = await this.auth.entrar(this.email, this.senha)
      await this.router.navigateByUrl(rotaDoPerfil(usuario.perfil), { replaceUrl: true })
    } catch (falha: unknown) {
      this.erro = this.mensagemDoErro(falha)
    } finally {
      this.processando = false
    }
  }

  selecionarConta(emailDaConta: string): void {
    this.email = emailDaConta
    this.senha = SENHA_DEMONSTRACAO
    this.erro = null
  }

  async restaurar(): Promise<void> {
    this.erro = null
    this.mensagem = null
    this.processando = true

    try {
      await this.auth.restaurarDemo()
      this.mensagem = 'Os dados fictícios de demonstração foram restaurados.'
    } catch (falha: unknown) {
      this.erro = this.mensagemDoErro(falha)
    } finally {
      this.processando = false
    }
  }

  alternarModo(): void {
    this.modoCadastro = !this.modoCadastro
    this.erro = null
    this.mensagem = null
  }

  voltarInicio(): void {
    void this.router.navigateByUrl('/')
  }

  private mensagemDoErro(erro: unknown): string {
    return erro instanceof Error
      ? erro.message
      : 'Não foi possível iniciar a sessão demonstrativa.'
  }
}
