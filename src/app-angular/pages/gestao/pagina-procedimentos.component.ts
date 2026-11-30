/*
  Permite que profissionais e administradores mantenham os procedimentos.
*/
import { ChangeDetectorRef, Component, inject } from '@angular/core'
import { FormsModule, type NgForm } from '@angular/forms'
import { Router } from '@angular/router'
import type { Procedimento } from '../../../models/Procedimento.ts'
import {
  excluirProcedimento,
  listarProcedimentos,
  restaurarProcedimento,
  salvarProcedimento,
} from '../../../services/servicoProcedimentos.ts'
import { lerImagemComoDataUrl } from '../../../utils/imagens.ts'
import { formatarPreco, reaisParaCentavos } from '../../../utils/moeda.ts'
import { AvisoComponent } from '../../componentes/aviso.component'
import { BotaoComponent } from '../../componentes/botao.component'
import { CampoTextoComponent } from '../../componentes/campo-texto.component'
import { CartaoComponent } from '../../componentes/cartao.component'
import { TituloSecaoComponent } from '../../componentes/titulo-secao.component'
import { EstadoAutenticacaoService } from '../../servicos/estado-autenticacao.service'

@Component({
  selector: 'ce-pagina-procedimentos',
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
          titulo="Procedimentos"
          descricao="Cadastre serviços, atualize preços e cuide das imagens da vitrine."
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
        <p role="status">Carregando procedimentos...</p>
      } @else {
        <div class="conteudo">
          <ce-cartao [titulo]="procedimentoEditando ? 'Editar procedimento' : 'Novo procedimento'">
            <form #form="ngForm" class="formulario" (ngSubmit)="salvar(form)">
              <ce-campo-texto
                id="nome-procedimento"
                rotulo="Nome do serviço"
                [required]="true"
                [(ngModel)]="nome"
                name="nome"
              />
              <div class="campo">
                <label class="rotulo" for="descricao-procedimento">Descrição</label>
                <textarea
                  id="descricao-procedimento"
                  class="entrada"
                  rows="4"
                  required
                  [(ngModel)]="descricao"
                  name="descricao"
                ></textarea>
              </div>
              <ce-campo-texto
                id="duracao-procedimento"
                rotulo="Duração em minutos"
                type="number"
                [min]="15"
                [max]="480"
                [step]="15"
                [required]="true"
                [(ngModel)]="duracaoMinutos"
                name="duracaoMinutos"
              />
              <ce-campo-texto
                id="preco-procedimento"
                rotulo="Preço em reais"
                type="number"
                [min]="1"
                [step]="0.01"
                [required]="true"
                [(ngModel)]="preco"
                name="preco"
              />
              <div class="campoImagem">
                <label for="imagem-procedimento">Imagem do serviço</label>
                <input
                  id="imagem-procedimento"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  (change)="selecionarImagem($event)"
                />
                <p>JPG, PNG ou WebP, com até 1 MB. Escolher outra imagem substitui a atual.</p>
              </div>
              @if (imagem) {
                <div class="previaImagem">
                  <img [src]="imagem" alt="Prévia da imagem do procedimento" />
                  <ce-botao variante="secundario" (click)="removerImagem()">Remover imagem</ce-botao>
                </div>
              }
              <div class="acoes">
                <ce-botao type="submit" [disabled]="form.invalid || salvando">
                  {{ salvando ? 'Salvando...' : procedimentoEditando ? 'Salvar alterações' : 'Cadastrar serviço' }}
                </ce-botao>
                @if (procedimentoEditando) {
                  <ce-botao variante="secundario" (click)="limparFormulario()">Cancelar edição</ce-botao>
                }
              </div>
            </form>
          </ce-cartao>

          <section class="listas" aria-label="Procedimentos cadastrados">
            <ce-cartao titulo="Serviços ativos">
              @if (ativos.length === 0) {
                <p>Nenhum serviço ativo no momento.</p>
              } @else {
                <ul class="lista">
                  @for (procedimento of ativos; track procedimento.id) {
                    <li class="linha">
                      @if (procedimento.imagem) {
                        <img class="miniatura" [src]="procedimento.imagem" [alt]="procedimento.nome" />
                      } @else {
                        <div class="miniaturaVazia">Sem imagem</div>
                      }
                      <div class="detalhes">
                        <strong>{{ procedimento.nome }}</strong>
                        <span>{{ procedimento.descricao }}</span>
                        <span>{{ procedimento.duracaoMinutos }} min · {{ formatarPreco(procedimento.precoCentavos) }}</span>
                      </div>
                      <div class="acoes">
                        <ce-botao tamanho="pequeno" variante="secundario" (click)="editar(procedimento)">
                          Editar
                        </ce-botao>
                        <ce-botao tamanho="pequeno" variante="secundario" (click)="arquivar(procedimento)">
                          Excluir
                        </ce-botao>
                      </div>
                    </li>
                  }
                </ul>
              }
            </ce-cartao>

            <ce-cartao titulo="Serviços arquivados">
              @if (arquivados.length === 0) {
                <p>Não há serviços arquivados.</p>
              } @else {
                <ul class="lista">
                  @for (procedimento of arquivados; track procedimento.id) {
                    <li class="linha">
                      <div class="detalhes">
                        <strong>{{ procedimento.nome }}</strong>
                        <span>{{ formatarPreco(procedimento.precoCentavos) }}</span>
                      </div>
                      <ce-botao tamanho="pequeno" variante="secundario" (click)="restaurar(procedimento)">
                        Reativar
                      </ce-botao>
                    </li>
                  }
                </ul>
              }
            </ce-cartao>
          </section>
        </div>
      }
    </main>
  `,
  styleUrl: '../../../pages/gestao/PaginaProcedimentos.css',
})
export class PaginaProcedimentosComponent {
  readonly formatarPreco = formatarPreco
  private readonly auth = inject(EstadoAutenticacaoService)
  private readonly router = inject(Router)
  private readonly detectarMudancas = inject(ChangeDetectorRef)

  procedimentos: Procedimento[] = []
  carregando = true
  salvando = false
  erro: string | null = null
  mensagem: string | null = null
  procedimentoEditando: string | null = null
  nome = ''
  descricao = ''
  duracaoMinutos = '30'
  preco = ''
  imagem: string | null = null

  constructor() {
    void this.carregar()
  }

  get ativos(): Procedimento[] {
    return this.procedimentos.filter((item) => item.ativo)
  }

  get arquivados(): Procedimento[] {
    return this.procedimentos.filter((item) => !item.ativo)
  }

  private async carregar(): Promise<void> {
    this.erro = null
    try {
      this.procedimentos = await listarProcedimentos()
    } catch (falha: unknown) {
      this.erro = falha instanceof Error
        ? falha.message
        : 'Não foi possível carregar os procedimentos.'
    } finally {
      this.carregando = false
      this.detectarMudancas.markForCheck()
    }
  }

  async salvar(form: NgForm): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario || form.invalid) return

    this.erro = null
    this.mensagem = null
    this.salvando = true
    try {
      await salvarProcedimento(usuario, {
        id: this.procedimentoEditando ?? undefined,
        nome: this.nome,
        descricao: this.descricao,
        duracaoMinutos: Number(this.duracaoMinutos),
        precoCentavos: reaisParaCentavos(this.preco),
        imagem: this.imagem,
      })
      this.mensagem = 'Procedimento salvo.'
      this.limparFormulario()
      await this.carregar()
    } catch (falha: unknown) {
      this.erro = falha instanceof Error ? falha.message : 'Não foi possível salvar o procedimento.'
    } finally {
      this.salvando = false
      this.detectarMudancas.markForCheck()
    }
  }

  async selecionarImagem(evento: Event): Promise<void> {
    const arquivo = (evento.target as HTMLInputElement).files?.[0]
    if (!arquivo) return

    this.erro = null
    try {
      this.imagem = await lerImagemComoDataUrl(arquivo)
    } catch (falha: unknown) {
      this.erro = falha instanceof Error ? falha.message : 'Não foi possível carregar a imagem.'
    } finally {
      this.detectarMudancas.markForCheck()
    }
  }

  removerImagem(): void {
    this.imagem = null
  }

  editar(procedimento: Procedimento): void {
    this.procedimentoEditando = procedimento.id
    this.nome = procedimento.nome
    this.descricao = procedimento.descricao
    this.duracaoMinutos = String(procedimento.duracaoMinutos)
    this.preco = (procedimento.precoCentavos / 100).toFixed(2)
    this.imagem = procedimento.imagem
    this.mensagem = null
    this.erro = null
  }

  async arquivar(procedimento: Procedimento): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario) return
    this.erro = null
    this.mensagem = null
    try {
      await excluirProcedimento(usuario, procedimento.id)
      this.mensagem = 'Procedimento arquivado. O histórico de agendamentos foi preservado.'
      await this.carregar()
    } catch (falha: unknown) {
      this.erro = falha instanceof Error ? falha.message : 'Não foi possível arquivar o procedimento.'
    }
    this.detectarMudancas.markForCheck()
  }

  async restaurar(procedimento: Procedimento): Promise<void> {
    const usuario = this.auth.usuario()
    if (!usuario) return
    this.erro = null
    this.mensagem = null
    try {
      await restaurarProcedimento(usuario, procedimento.id)
      this.mensagem = 'Procedimento reativado.'
      await this.carregar()
    } catch (falha: unknown) {
      this.erro = falha instanceof Error ? falha.message : 'Não foi possível reativar o procedimento.'
    }
    this.detectarMudancas.markForCheck()
  }

  limparFormulario(): void {
    this.procedimentoEditando = null
    this.nome = ''
    this.descricao = ''
    this.duracaoMinutos = '30'
    this.preco = ''
    this.imagem = null
  }

  voltar(): void {
    void this.router.navigateByUrl(this.auth.usuario()?.perfil === 'ADMINISTRADOR'
      ? '/administrador'
      : '/profissional')
  }
}
