/*
  Repositorio.ts
  Define operações básicas para qualquer forma de persistência.
*/
export interface Repositorio<T extends { id: string }> {
  listar(): Promise<T[]>
  buscarPorId(id: string): Promise<T | null>
  criar(dados: Omit<T, 'id' | 'criadoEm' | 'atualizadoEm'>): Promise<T>
  atualizar(id: string, dados: Partial<Omit<T, 'id' | 'criadoEm'>>): Promise<T>
  excluir(id: string): Promise<void>
}
