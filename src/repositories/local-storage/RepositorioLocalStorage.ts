/*
  RepositorioLocalStorage.ts
  Implementa o repositório usando o armazenamento do navegador.
*/
import type { Entidade } from '../../models/Entidade.ts'
import type { Repositorio } from '../interfaces/Repositorio.ts'

export class RepositorioLocalStorage<T extends Entidade> implements Repositorio<T> {
  private readonly chave: string
  private readonly obterArmazenamento: () => Storage

  constructor(
    chave: string,
    obterArmazenamento: () => Storage = () => window.localStorage,
  ) {
    this.chave = chave
    this.obterArmazenamento = obterArmazenamento
  }

  async listar(): Promise<T[]> {
    return this.lerItens()
  }

  async buscarPorId(id: string): Promise<T | null> {
    return this.lerItens().find((item) => item.id === id) ?? null
  }

  async criar(dados: Omit<T, 'id' | 'criadoEm' | 'atualizadoEm'>): Promise<T> {
    const itens = this.lerItens()
    const agora = new Date().toISOString()
    const novoItem = {
      ...dados,
      id: crypto.randomUUID(),
      criadoEm: agora,
      atualizadoEm: agora,
    } as T

    this.gravarItens([...itens, novoItem])
    return novoItem
  }

  async atualizar(
    id: string,
    dados: Partial<Omit<T, 'id' | 'criadoEm'>>,
  ): Promise<T> {
    const itens = this.lerItens()
    const indice = itens.findIndex((item) => item.id === id)

    if (indice < 0) {
      throw new Error(`Não foi possível atualizar o registro "${id}": ele não existe.`)
    }

    const atualizado = {
      ...itens[indice],
      ...dados,
      id,
      criadoEm: itens[indice].criadoEm,
      atualizadoEm: new Date().toISOString(),
    } as T
    itens[indice] = atualizado
    this.gravarItens(itens)
    return atualizado
  }

  async excluir(id: string): Promise<void> {
    const itens = this.lerItens()
    const restantes = itens.filter((item) => item.id !== id)

    if (restantes.length === itens.length) {
      throw new Error(`Não foi possível excluir o registro "${id}": ele não existe.`)
    }

    this.gravarItens(restantes)
  }

  async inicializar(dadosIniciais: T[]): Promise<void> {
    const armazenamento = this.obterArmazenamento()

    if (armazenamento.getItem(this.chave) === null) {
      this.gravarItens(dadosIniciais)
    }
  }

  async restaurar(dadosIniciais: T[]): Promise<void> {
    this.gravarItens(dadosIniciais)
  }

  private lerItens(): T[] {
    const conteudo = this.obterArmazenamento().getItem(this.chave)

    if (conteudo === null) {
      return []
    }

    const dados: unknown = JSON.parse(conteudo)

    if (
      !Array.isArray(dados) ||
      dados.some(
        (item: unknown) =>
          typeof item !== 'object' ||
          item === null ||
          !('id' in item) ||
          typeof item.id !== 'string',
      )
    ) {
      throw new Error(`Os dados armazenados em "${this.chave}" estão inválidos.`)
    }

    return dados as T[]
  }

  private gravarItens(itens: T[]): void {
    try {
      this.obterArmazenamento().setItem(this.chave, JSON.stringify(itens))
    } catch (erro: unknown) {
      if (erro instanceof DOMException && (
        erro.name === 'QuotaExceededError' ||
        erro.name === 'NS_ERROR_DOM_QUOTA_REACHED'
      )) {
        throw new Error(
          'O armazenamento demonstrativo está cheio. Remova ou use uma imagem menor e tente novamente.',
        )
      }

      throw erro
    }
  }
}
