import { PRATELEIRAS, type Bipado, type Movimento, type Prateleira, type Produto } from './estoque'

export interface Dados {
  produtos: Produto[]
  movimentos: Movimento[]
  /** Uma contagem por prateleira, para dar para parar uma e continuar depois. */
  contagens: Record<Prateleira, Bipado[]>
}

export type Acao =
  | { tipo: 'bipar'; prateleira: Prateleira; bipado: Bipado }
  | { tipo: 'desfazer'; prateleira: Prateleira }
  | { tipo: 'recontar'; prateleira: Prateleira; ean: string }
  | { tipo: 'acertar'; prateleira: Prateleira; ajustes: Movimento[] }
  | { tipo: 'mover'; movimento: Movimento }
  | { tipo: 'cadastrar'; produto: Produto; entrada?: Movimento }
  | { tipo: 'recomecar'; dados: Dados }

export const movimento = (ean: string, tipo: Movimento['tipo'], quantidade: number, quando = new Date()): Movimento => ({
  id: crypto.randomUUID(),
  ean,
  tipo,
  quantidade,
  quando: quando.toISOString(),
})

export function atualizar(dados: Dados, acao: Acao): Dados {
  const contar = (prateleira: Prateleira, bipados: Bipado[]) => ({ ...dados, contagens: { ...dados.contagens, [prateleira]: bipados } })
  switch (acao.tipo) {
    case 'bipar': {
      const atual = dados.contagens[acao.prateleira]
      // Tocar duas vezes na mesma unidade não conta duas vezes.
      if (acao.bipado.unidade && atual.some((b) => b.unidade === acao.bipado.unidade)) return dados
      return contar(acao.prateleira, [...atual, acao.bipado])
    }
    case 'desfazer':
      return contar(acao.prateleira, dados.contagens[acao.prateleira].slice(0, -1))
    case 'recontar':
      return contar(acao.prateleira, dados.contagens[acao.prateleira].filter((b) => b.ean !== acao.ean))
    case 'acertar':
      return { ...contar(acao.prateleira, []), movimentos: [...dados.movimentos, ...acao.ajustes] }
    case 'mover':
      return { ...dados, movimentos: [...dados.movimentos, acao.movimento] }
    case 'cadastrar':
      if (dados.produtos.some((p) => p.ean === acao.produto.ean)) return dados
      return { ...dados, produtos: [...dados.produtos, acao.produto], movimentos: acao.entrada ? [...dados.movimentos, acao.entrada] : dados.movimentos }
    case 'recomecar':
      return acao.dados
  }
}

const CHAVE = 'bipe-v1'

export function carregar(exemplo: () => Dados): Dados {
  try {
    const guardado = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Dados | null
    if (guardado && Array.isArray(guardado.produtos) && Array.isArray(guardado.movimentos) && PRATELEIRAS.every((p) => Array.isArray(guardado.contagens?.[p]))) return guardado
  } catch {
    // Dado estragado ou armazenamento bloqueado: começa do exemplo.
  }
  return exemplo()
}

export function guardar(dados: Dados) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(dados))
  } catch {
    // Sem armazenamento, vale só enquanto a página está aberta.
  }
}
