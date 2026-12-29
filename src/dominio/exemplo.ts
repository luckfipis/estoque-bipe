import { movimento, type Dados } from './dados'
import { digitoVerificador } from './ean'
import type { Movimento, Prateleira, Produto } from './estoque'

export type Forma = 'caderno' | 'frasco' | 'caixa' | 'rolo' | 'caneca' | 'pote' | 'garrafa' | 'spray' | 'bloco'

interface Exemplo {
  nome: string
  prateleira: Prateleira
  preco: number
  sistema: number
  /** Quantos a mais ou a menos existem de verdade na prateleira. */
  desvio: number
  forma: Forma
  cor: string
}

// Loja, produtos e preços inventados.
const LISTA: Exemplo[] = [
  { nome: 'Caderno 96 folhas', prateleira: 'Papelaria', preco: 1490, sistema: 6, desvio: -1, forma: 'caderno', cor: '#e8483f' },
  { nome: 'Cola branca', prateleira: 'Papelaria', preco: 550, sistema: 5, desvio: 0, forma: 'frasco', cor: '#2f6fd6' },
  { nome: 'Lápis de cor', prateleira: 'Papelaria', preco: 2290, sistema: 3, desvio: 1, forma: 'caixa', cor: '#f08a24' },
  { nome: 'Fita adesiva', prateleira: 'Papelaria', preco: 420, sistema: 5, desvio: -2, forma: 'rolo', cor: '#c98f4e' },
  { nome: 'Caneca de louça', prateleira: 'Cozinha', preco: 2490, sistema: 5, desvio: -1, forma: 'caneca', cor: '#e8483f' },
  { nome: 'Pote com tampa', prateleira: 'Cozinha', preco: 1890, sistema: 4, desvio: 0, forma: 'pote', cor: '#2f6fd6' },
  { nome: 'Garrafa térmica', prateleira: 'Cozinha', preco: 5990, sistema: 3, desvio: 0, forma: 'garrafa', cor: '#23705a' },
  { nome: 'Filtro de café', prateleira: 'Cozinha', preco: 690, sistema: 5, desvio: -1, forma: 'caixa', cor: '#8a5a35' },
  { nome: 'Detergente', prateleira: 'Limpeza', preco: 299, sistema: 6, desvio: -2, forma: 'frasco', cor: '#3f9e4d' },
  { nome: 'Esponja', prateleira: 'Limpeza', preco: 350, sistema: 4, desvio: 1, forma: 'bloco', cor: '#f2b705' },
  { nome: 'Limpa-vidros', prateleira: 'Limpeza', preco: 1250, sistema: 4, desvio: 0, forma: 'spray', cor: '#2f6fd6' },
  { nome: 'Sabão em barra', prateleira: 'Limpeza', preco: 390, sistema: 5, desvio: 0, forma: 'bloco', cor: '#8cc6e8' },
]

/** Códigos que começam com 2 são de uso interno das lojas, então nenhum produto real tem estes. */
const codigo = (i: number) => {
  const base = `2000000${String(1010 + i * 137).padStart(5, '0')}`
  return base + digitoVerificador(base)
}

const EXEMPLOS = new Map(LISTA.map((e, i) => [codigo(i), e]))

export const aparencia = (ean: string) => EXEMPLOS.get(ean)

const CANECA = codigo(4)

export interface Unidade {
  id: string
  ean: string
}

/**
 * O que está de verdade na prateleira desenhada. Entradas e saídas mexem nela.
 * Ajuste não, porque ele só corrige o número do sistema.
 */
export function naPrateleira(produto: Produto, movimentos: Movimento[]): Unidade[] {
  const real = movimentos.reduce((t, m) => (m.ean === produto.ean && m.tipo !== 'ajuste' ? t + m.quantidade : t), EXEMPLOS.get(produto.ean)?.desvio ?? 0)
  return Array.from({ length: Math.max(0, real) }, (_, i) => ({ id: `${produto.ean}-${i}`, ean: produto.ean }))
}

/** A caneca que falta na Cozinha foi esquecida no meio da Papelaria. */
export const PERDIDA: Unidade & { prateleira: Prateleira } = { id: 'perdida', ean: CANECA, prateleira: 'Papelaria' }

export function dadosDeExemplo(agora = new Date()): Dados {
  const ha = (dias: number) => new Date(agora.getTime() - dias * 86_400_000)
  return {
    produtos: LISTA.map((e, i) => ({ ean: codigo(i), nome: e.nome, prateleira: e.prateleira, precoEmCentavos: e.preco })),
    movimentos: LISTA.flatMap((e, i) => [
      movimento(codigo(i), 'entrada', e.sistema + 3 + (i % 4), ha(18)),
      movimento(codigo(i), 'saida', -(3 + (i % 4)), ha(2 + (i % 5))),
    ]),
    contagens: { Papelaria: [], Cozinha: [], Limpeza: [] },
  }
}
