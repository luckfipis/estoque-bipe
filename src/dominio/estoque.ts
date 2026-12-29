export const PRATELEIRAS = ['Papelaria', 'Cozinha', 'Limpeza'] as const
export type Prateleira = (typeof PRATELEIRAS)[number]

export interface Produto {
  ean: string
  nome: string
  prateleira: Prateleira
  precoEmCentavos: number
}

/** Tudo que muda o estoque vira um movimento. Saída e ajuste para menos são negativos. */
export interface Movimento {
  id: string
  ean: string
  tipo: 'entrada' | 'saida' | 'ajuste'
  quantidade: number
  quando: string
}

export interface Bipado {
  ean: string
  /** Qual unidade da prateleira de exemplo foi tocada. Vazio quando veio da câmera ou do leitor. */
  unidade?: string
}

/** O saldo não é guardado em lugar nenhum: é sempre a soma dos movimentos. */
export function saldo(movimentos: Movimento[], ean: string) {
  return movimentos.reduce((total, m) => (m.ean === ean ? total + m.quantidade : total), 0)
}

export interface Linha {
  produto: Produto
  sistema: number
  contado: number
  /** Negativo falta, positivo sobra. */
  diferenca: number
}

export function conferir(prateleira: Prateleira, bipados: Bipado[], produtos: Produto[], movimentos: Movimento[]) {
  const linhas: Linha[] = produtos
    .filter((p) => p.prateleira === prateleira)
    .map((produto) => {
      const sistema = saldo(movimentos, produto.ean)
      const contado = bipados.filter((b) => b.ean === produto.ean).length
      return { produto, sistema, contado, diferenca: contado - sistema }
    })
  const lidos = new Set(bipados.map((b) => b.ean))
  const somar = (parte: Linha[]) => parte.reduce((t, l) => t + Math.abs(l.diferenca), 0)
  const faltando = linhas.filter((l) => l.diferenca < 0)
  return {
    diferentes: linhas.filter((l) => l.diferenca).sort((a, b) => a.diferenca - b.diferenca),
    certos: linhas.filter((l) => !l.diferenca),
    foraDoLugar: produtos.filter((p) => p.prateleira !== prateleira && lidos.has(p.ean)),
    faltam: somar(faltando),
    sobram: somar(linhas.filter((l) => l.diferenca > 0)),
    valorFaltando: faltando.reduce((t, l) => t - l.diferenca * l.produto.precoEmCentavos, 0),
  }
}

const itens = (n: number) => `${n} ${n === 1 ? 'item' : 'itens'}`

export function resumo({ faltam, sobram }: { faltam: number; sobram: number }) {
  const falta = `${faltam === 1 ? 'Falta' : 'Faltam'} ${itens(faltam)}`
  if (faltam && sobram) return `${falta} e ${sobram === 1 ? 'sobra' : 'sobram'} ${sobram}`
  if (faltam) return falta
  if (sobram) return `${sobram === 1 ? 'Sobra' : 'Sobram'} ${itens(sobram)}`
  return 'Bateu tudo'
}

export const reais = (centavos: number) => (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
